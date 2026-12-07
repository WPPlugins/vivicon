/*!
 * Vivicon front-end – lightweight icon & button animations.
 * No dependencies. GPL-2.0-or-later.
 */
( function ( w, d ) {
	'use strict';

	var cfg = w.viviconConfig || {};
	var settings = cfg.settings || {};
	var durations = cfg.animations || {};
	var entrances = cfg.entrances || [];
	var iconSelector = cfg.icons || 'svg,i';

	var TRIGGERS = [ 'hover', 'card', 'scroll', 'load', 'click', 'loop', 'every' ];
	var CLASS_RX = /^vvc-(hover|card|scroll|load|click|loop|every)-([a-z-]+)$/;
	var SHAPES = 'path,circle,rect,line,polyline,polygon,ellipse';
	var CARD = 'li,.elementor-widget,.e-con,.wp-block-column,.wp-block-group,.wp-block-button,.wp-block-social-links,' +
		'.et_pb_module,.fl-module,.brxe-block,.brxe-div,.brxe-icon-box,.ct-div-block,.kt-inside-inner-col';

	var done = typeof WeakSet === 'function' ? new WeakSet() : null;
	var each = function ( list, fn ) {
		Array.prototype.forEach.call( list, fn );
	};
	var observer = null;

	function isDone( el ) {
		return done ? done.has( el ) : el.hasAttribute( 'data-vvc-done' );
	}

	function markDone( el ) {
		if ( done ) {
			done.add( el );
		} else {
			el.setAttribute( 'data-vvc-done', '' );
		}
	}

	/* An element is skipped if it, an ancestor, or a descendant is already animated. */
	function isTaken( el ) {
		if ( isDone( el ) ) {
			return true;
		}
		var parent = el.parentElement;
		if ( parent && parent.closest( '.vvc' ) ) {
			return true;
		}
		return ! el.classList.contains( 'vvc' ) && !! el.querySelector( '.vvc' );
	}

	function host( el ) {
		var parent = el.parentElement;
		return ( parent && parent.closest( CARD ) ) || parent || el;
	}

	function hasSvg( el ) {
		return el.tagName.toLowerCase() === 'svg' || !! el.querySelector( 'svg' );
	}

	/* Prepare SVG shapes for the line-draw effect (measured at play time). */
	function prepDraw( el ) {
		each( el.querySelectorAll( SHAPES ), function ( shape ) {
			var len = 0;
			try {
				len = shape.getTotalLength();
			} catch ( e ) {}
			if ( ! len ) {
				return;
			}
			shape.style.setProperty( '--vvc-len', Math.ceil( len ) );
			if ( w.getComputedStyle( shape ).stroke === 'none' ) {
				var svg = shape.ownerSVGElement;
				var width = 1.5;
				if ( svg && svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ) {
					var rendered = svg.getBoundingClientRect().width;
					if ( rendered ) {
						width = 1.5 * svg.viewBox.baseVal.width / rendered;
					}
				}
				shape.style.setProperty( '--vvc-sw', width.toFixed( 2 ) );
				shape.setAttribute( 'data-vvc-s', '' );
			}
		} );
	}

	function play( el, restart ) {
		var cl = el.classList;
		if ( cl.contains( 'vvc-play' ) ) {
			if ( ! restart ) {
				return;
			}
			cl.remove( 'vvc-play' );
			void el.offsetWidth; // Force reflow so the animation restarts.
		}
		if ( cl.contains( 'vvc-a-draw' ) ) {
			prepDraw( el );
		}
		cl.remove( 'vvc-pre' );
		cl.add( 'vvc-play' );

		// Draw animates child shapes, so use a timer instead of animationend.
		if ( cl.contains( 'vvc-a-draw' ) && ! cl.contains( 'vvc-loop' ) ) {
			clearTimeout( el.vvcTimer );
			el.vvcTimer = setTimeout( function () {
				cl.remove( 'vvc-play' );
			}, ( el.vvcMs || 1400 ) + 60 );
		}
	}

	function magnetic( el, zone ) {
		var max = 10;
		var clamp = function ( v ) {
			return Math.max( -max, Math.min( max, v ) );
		};
		zone.addEventListener( 'mousemove', function ( e ) {
			var r = el.getBoundingClientRect();
			el.style.setProperty( '--vvc-mx', clamp( ( e.clientX - r.left - r.width / 2 ) * 0.35 ).toFixed( 1 ) + 'px' );
			el.style.setProperty( '--vvc-my', clamp( ( e.clientY - r.top - r.height / 2 ) * 0.35 ).toFixed( 1 ) + 'px' );
		} );
		zone.addEventListener( 'mouseleave', function () {
			el.style.setProperty( '--vvc-mx', '0px' );
			el.style.setProperty( '--vvc-my', '0px' );
		} );
	}

	function getObserver() {
		if ( observer || ! ( 'IntersectionObserver' in w ) ) {
			return observer;
		}
		observer = new IntersectionObserver( function ( entries ) {
			each( entries, function ( entry ) {
				var el = entry.target;
				if ( el.vvcEvery ) {
					el.vvcVisible = entry.isIntersecting;
					return;
				}
				// Visible enough: 10% of the element, or a quarter of the screen for very tall elements.
				var seen = entry.isIntersecting && ( entry.intersectionRatio >= 0.1 || entry.intersectionRect.height >= w.innerHeight * 0.25 );
				if ( seen ) {
					play( el );
					if ( ! settings.scrollReplay ) {
						observer.unobserve( el );
					}
				} else if ( ! entry.isIntersecting && settings.scrollReplay && ! el.classList.contains( 'vvc-play' ) && el.classList.contains( 'vvc-entrance' ) ) {
					el.classList.add( 'vvc-pre' );
				}
			} );
		}, { threshold: [ 0, 0.1, 0.25 ] } );
		return observer;
	}

	function observe( el ) {
		var io = getObserver();
		if ( io ) {
			io.observe( el );
			return;
		}
		// No IntersectionObserver: treat everything as visible.
		el.vvcVisible = true;
		if ( ! el.vvcEvery ) {
			play( el );
		}
	}

	/**
	 * Animate one element.
	 *
	 * @param {Element} el Element.
	 * @param {Object}  o  { a: animation, t: trigger, dur: ms, delay: ms, every: seconds }
	 */
	function apply( el, o ) {
		if ( ! el || el.nodeType !== 1 || isTaken( el ) ) {
			return;
		}
		var a = o.a;
		var t = TRIGGERS.indexOf( o.t ) > -1 ? o.t : 'hover';
		if ( ! Object.prototype.hasOwnProperty.call( durations, a ) ) {
			return;
		}
		if ( a === 'draw' && ! hasSvg( el ) ) {
			a = 'pop'; // Font icons cannot be drawn; fall back gracefully.
		}
		var dur = parseInt( o.dur, 10 ) || durations[ a ] || 800;
		var delay = parseInt( o.delay, 10 ) || 0;
		var cl = el.classList;

		markDone( el );
		cl.remove( 'vvc-play', 'vvc-pre' ); // Clean state on cloned nodes (sliders).
		cl.add( 'vvc', 'vvc-a-' + a );
		el.vvcMs = dur + delay;

		if ( w.getComputedStyle( el ).display === 'inline' ) {
			el.style.display = 'inline-block';
		}
		el.style.setProperty( '--vvc-dur', dur + 'ms' );
		if ( delay ) {
			el.style.setProperty( '--vvc-delay', delay + 'ms' );
		}

		if ( a === 'magnetic' ) {
			magnetic( el, t === 'card' ? host( el ) : el );
			return;
		}

		var isEntrance = entrances.indexOf( a ) > -1;
		if ( isEntrance ) {
			cl.add( 'vvc-entrance' );
		}

		el.addEventListener( 'animationend', function ( e ) {
			if ( e.target === el && ! cl.contains( 'vvc-loop' ) ) {
				cl.remove( 'vvc-play' );
			}
		} );

		switch ( t ) {
			case 'hover':
				el.addEventListener( 'mouseenter', function () {
					play( el );
				} );
				break;
			case 'card':
				host( el ).addEventListener( 'mouseenter', function () {
					play( el );
				} );
				break;
			case 'click':
				el.addEventListener( 'click', function () {
					play( el, true );
				} );
				break;
			case 'load':
				play( el );
				break;
			case 'loop':
				cl.add( 'vvc-loop' );
				play( el );
				break;
			case 'every':
				el.vvcEvery = true;
				observe( el );
				setInterval( function () {
					if ( el.vvcVisible && ! d.hidden && el.isConnected ) {
						play( el, true );
					}
				}, Math.min( 60, Math.max( 1, parseInt( o.every, 10 ) || 4 ) ) * 1000 );
				break;
			default: // scroll
				if ( isEntrance ) {
					cl.add( 'vvc-pre' );
				}
				observe( el );
		}
	}

	/* Elements that use classes such as "vvc-hover-wiggle vvc-dur-600". */
	function fromClasses( root ) {
		each( root.querySelectorAll( '[class*="vvc-"]' ), function ( node ) {
			var o = null;
			var extra = {};
			each( node.classList, function ( c ) {
				var m = CLASS_RX.exec( c );
				if ( m ) {
					o = { t: m[ 1 ], a: m[ 2 ] };
					return;
				}
				m = /^vvc-(dur|delay|int)-(\d+)$/.exec( c );
				if ( m ) {
					extra[ m[ 1 ] ] = parseInt( m[ 2 ], 10 );
				}
			} );
			if ( ! o ) {
				return;
			}
			o.dur = extra.dur;
			o.delay = extra.delay;
			o.every = extra.int;
			if ( node.classList.contains( 'vvc-icons' ) ) {
				each( node.querySelectorAll( iconSelector ), function ( icon ) {
					apply( icon, o );
				} );
			} else {
				apply( node, o );
			}
		} );
	}

	function scan( root ) {
		root = root && root.querySelectorAll ? root : d;
		fromClasses( root );
		each( cfg.rules || [], function ( rule ) {
			var list;
			try {
				list = root.querySelectorAll( rule.s );
			} catch ( e ) {
				return; // Invalid custom selector – ignore it.
			}
			each( list, function ( el ) {
				apply( el, rule );
			} );
		} );
	}

	/* Re-scan when builders, popups, sliders or AJAX add new content (throttled). */
	function watch() {
		if ( ! ( 'MutationObserver' in w ) || ! d.body ) {
			return;
		}
		var queued = false;
		new MutationObserver( function ( mutations ) {
			if ( queued ) {
				return;
			}
			var added = mutations.some( function ( m ) {
				return m.addedNodes.length > 0;
			} );
			if ( ! added ) {
				return;
			}
			queued = true;
			setTimeout( function () {
				queued = false;
				scan( d );
			}, 300 );
		} ).observe( d.body, { childList: true, subtree: true } );
	}

	// Public API: Vivicon.scan(), Vivicon.apply( el, options ), Vivicon.play( el ).
	w.Vivicon = { scan: scan, apply: apply, play: play };

	if ( cfg.admin ) {
		return; // Settings page uses the API for previews only.
	}
	var mq = function ( q ) {
		return w.matchMedia && w.matchMedia( q ).matches;
	};
	if ( settings.reducedMotion && mq( '(prefers-reduced-motion: reduce)' ) ) {
		return;
	}
	if ( settings.disableMobile && mq( '(max-width: ' + ( parseInt( settings.breakpoint, 10 ) || 767 ) + 'px)' ) ) {
		return;
	}

	function start() {
		scan( d );
		watch();
	}
	if ( d.readyState === 'loading' ) {
		d.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}
}( window, document ) );
