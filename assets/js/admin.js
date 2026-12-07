/*!
 * Vivicon settings page.
 */
( function ( w, d ) {
	'use strict';

	var data = w.viviconAdmin || { durations: {}, i18n: {} };
	var i18n = data.i18n || {};
	var root = d.querySelector( '.vvc-admin' );
	if ( ! root || ! w.Vivicon ) {
		return;
	}

	var $ = function ( sel, ctx ) {
		return ( ctx || root ).querySelector( sel );
	};
	var $$ = function ( sel, ctx ) {
		return Array.prototype.slice.call( ( ctx || root ).querySelectorAll( sel ) );
	};

	/* ---------- Preview ---------- */
	function preview( stage, anim, dur, delay ) {
		var old = $( '.vvc-demo', stage );
		if ( ! old ) {
			return;
		}
		var fresh = d.createElement( 'span' );
		fresh.className = 'vvc-demo';
		fresh.innerHTML = old.innerHTML;
		old.parentNode.replaceChild( fresh, old );
		stage.classList.toggle( 'is-magnetic', anim === 'magnetic' );
		if ( ! stage.hasAttribute( 'data-title' ) ) {
			stage.setAttribute( 'data-title', stage.title || '' );
		}
		stage.title = anim === 'magnetic' ? ( i18n.magnetic || '' ) : stage.getAttribute( 'data-title' );
		w.Vivicon.apply( fresh, {
			a: anim,
			t: anim === 'magnetic' ? 'card' : 'load',
			dur: parseInt( dur, 10 ) || data.durations[ anim ] || 800,
			delay: Math.min( parseInt( delay, 10 ) || 0, 1500 )
		} );
	}

	/* ---------- Tabs ---------- */
	function showTab( name ) {
		var found = false;
		$$( '.vvc-tab' ).forEach( function ( tab ) {
			var active = tab.getAttribute( 'data-tab' ) === name;
			found = found || active;
			tab.classList.toggle( 'is-active', active );
			tab.setAttribute( 'aria-selected', active ? 'true' : 'false' );
		} );
		if ( ! found ) {
			return;
		}
		$$( '.vvc-panel' ).forEach( function ( panel ) {
			var active = panel.getAttribute( 'data-panel' ) === name;
			panel.classList.toggle( 'is-active', active );
			panel.hidden = ! active;
		} );
		$( '.vvc-savebar' ).classList.toggle( 'is-muted', name !== 'rules' && name !== 'settings' );
	}
	$$( '.vvc-tab' ).forEach( function ( tab ) {
		tab.addEventListener( 'click', function () {
			var name = tab.getAttribute( 'data-tab' );
			showTab( name );
			if ( w.history && w.history.replaceState ) {
				w.history.replaceState( null, '', '#' + name );
			}
		} );
	} );
	if ( w.location.hash ) {
		showTab( w.location.hash.slice( 1 ) );
	}

	/* ---------- Dirty state ---------- */
	var form = $( '.vvc-form' );
	function dirty() {
		$( '.vvc-dirty' ).classList.remove( 'is-hidden' );
	}
	form.addEventListener( 'change', function ( e ) {
		if ( e.target.name ) {
			dirty();
		}
	} );

	/* ---------- Rules ---------- */
	var list = $( '.vvc-rules' );
	var template = d.getElementById( 'vvc-rule-template' );
	var next = parseInt( list.getAttribute( 'data-next' ), 10 ) || 0;

	function refreshEmpty() {
		$( '.vvc-empty' ).classList.toggle( 'is-hidden', list.children.length > 0 );
	}

	function validateSelector( row ) {
		var target = $( '.vvc-target', row ).value;
		var input = $( '.vvc-selector', row );
		var msg = $( '.vvc-selector-msg', row );
		var text = '';
		input.classList.toggle( 'is-hidden', target !== 'custom' );
		if ( target === 'custom' ) {
			var value = input.value.trim();
			if ( ! value ) {
				text = i18n.required || '';
			} else {
				try {
					d.createDocumentFragment().querySelector( value );
				} catch ( err ) {
					text = i18n.invalid || '';
				}
			}
		}
		msg.textContent = text;
		input.classList.toggle( 'is-invalid', !! text && !! input.value.trim() );
	}

	function previewRow( row ) {
		preview( $( '.vvc-play-preview', row ), $( '.vvc-anim', row ).value, $( '.vvc-dur', row ).value, 0 );
	}

	function syncRow( row ) {
		row.classList.toggle( 'is-off', ! $( '.vvc-on', row ).checked );
		$( '.vvc-field--interval', row ).classList.toggle( 'is-hidden', $( '.vvc-trigger', row ).value !== 'every' );
		validateSelector( row );
	}

	function bindRow( row ) {
		syncRow( row );
		row.addEventListener( 'change', function ( e ) {
			var cl = e.target.classList;
			if ( cl.contains( 'vvc-anim' ) ) {
				var rec = data.durations[ e.target.value ];
				if ( rec ) {
					$( '.vvc-dur', row ).value = rec;
				}
				previewRow( row );
			}
			if ( cl.contains( 'vvc-dur' ) ) {
				previewRow( row );
			}
			syncRow( row );
		} );
		$( '.vvc-selector', row ).addEventListener( 'input', function () {
			validateSelector( row );
		} );
		$( '.vvc-play-preview', row ).addEventListener( 'click', function () {
			previewRow( row );
		} );
		$( '.vvc-remove', row ).addEventListener( 'click', function () {
			row.parentNode.removeChild( row );
			refreshEmpty();
			dirty();
		} );
		$( '.vvc-up', row ).addEventListener( 'click', function () {
			if ( row.previousElementSibling ) {
				list.insertBefore( row, row.previousElementSibling );
				dirty();
			}
		} );
		$( '.vvc-down', row ).addEventListener( 'click', function () {
			if ( row.nextElementSibling ) {
				list.insertBefore( row.nextElementSibling, row );
				dirty();
			}
		} );
	}

	$$( '.vvc-rule', list ).forEach( bindRow );

	$( '.vvc-add' ).addEventListener( 'click', function () {
		var html = template.innerHTML.replace( /__i__/g, String( next++ ) );
		var wrap = d.createElement( 'div' );
		wrap.innerHTML = html.trim();
		var row = wrap.firstElementChild;
		list.appendChild( row );
		bindRow( row );
		refreshEmpty();
		dirty();
		row.classList.add( 'is-new' );
		$( '.vvc-target', row ).focus();
		previewRow( row );
	} );

	// Block saving while a custom selector is invalid or empty.
	form.addEventListener( 'submit', function ( e ) {
		var bad = $$( '.vvc-rule', list ).filter( function ( row ) {
			validateSelector( row );
			return $( '.vvc-target', row ).value === 'custom' && $( '.vvc-selector-msg', row ).textContent;
		} );
		if ( bad.length ) {
			e.preventDefault();
			showTab( 'rules' );
			$( '.vvc-selector', bad[ 0 ] ).focus();
		}
	} );

	/* ---------- Class builder ---------- */
	var b = {
		trigger: $( '.vvc-b-trigger' ),
		anim: $( '.vvc-b-anim' ),
		dur: $( '.vvc-b-dur' ),
		delay: $( '.vvc-b-delay' ),
		int: $( '.vvc-b-int' ),
		icons: $( '.vvc-b-icons' )
	};

	function buildClass( replay ) {
		var t = b.trigger.value;
		var a = b.anim.value;
		var dur = parseInt( b.dur.value, 10 ) || 0;
		var delay = parseInt( b.delay.value, 10 ) || 0;
		var every = parseInt( b.int.value, 10 ) || 4;
		var cls = [ 'vvc-' + t + '-' + a ];
		var sc = '[vivicon animation="' + a + '" trigger="' + t + '"';

		if ( dur && dur !== data.durations[ a ] ) {
			cls.push( 'vvc-dur-' + dur );
			sc += ' duration="' + dur + '"';
		}
		if ( delay ) {
			cls.push( 'vvc-delay-' + delay );
			sc += ' delay="' + delay + '"';
		}
		if ( t === 'every' ) {
			cls.push( 'vvc-int-' + every );
			sc += ' interval="' + every + '"';
		}
		if ( b.icons.checked ) {
			cls.push( 'vvc-icons' );
			sc += ' icons="yes"';
		}
		$( '.vvc-b-int-wrap' ).classList.toggle( 'is-hidden', t !== 'every' );
		$( '.vvc-b-class' ).textContent = cls.join( ' ' );
		$( '.vvc-b-short' ).textContent = sc + ']…[/vivicon]';
		if ( replay ) {
			preview( $( '.vvc-b-preview' ), a, dur, delay );
		}
	}

	b.anim.addEventListener( 'change', function () {
		b.dur.value = data.durations[ b.anim.value ] || 800;
		buildClass( true );
	} );
	[ b.trigger, b.dur, b.delay, b.int, b.icons ].forEach( function ( el ) {
		el.addEventListener( 'input', function () {
			buildClass( false );
		} );
		el.addEventListener( 'change', function () {
			buildClass( el !== b.icons && el !== b.trigger );
		} );
	} );
	$( '.vvc-b-preview' ).addEventListener( 'click', function () {
		preview( $( '.vvc-b-preview' ), b.anim.value, b.dur.value, b.delay.value );
	} );
	buildClass( false );

	/* ---------- Copy buttons ---------- */
	$$( '.vvc-copy' ).forEach( function ( btn ) {
		btn.addEventListener( 'click', function () {
			var text = $( btn.getAttribute( 'data-copy' ) ).textContent;
			var ok = function () {
				btn.textContent = i18n.copied || 'Copied!';
				setTimeout( function () {
					btn.textContent = i18n.copy || 'Copy';
				}, 1500 );
			};
			if ( w.navigator.clipboard && w.isSecureContext ) {
				w.navigator.clipboard.writeText( text ).then( ok );
				return;
			}
			var ta = d.createElement( 'textarea' );
			ta.value = text;
			ta.setAttribute( 'readonly', '' );
			ta.style.position = 'fixed';
			ta.style.opacity = '0';
			d.body.appendChild( ta );
			ta.select();
			try {
				d.execCommand( 'copy' );
				ok();
			} catch ( err ) {}
			d.body.removeChild( ta );
		} );
	} );

	/* ---------- Gallery ---------- */
	$$( '.vvc-tile' ).forEach( function ( tile ) {
		var run = function () {
			preview( $( '.vvc-stage', tile ), tile.getAttribute( 'data-anim' ) );
		};
		tile.addEventListener( 'click', run );
		tile.addEventListener( 'mouseenter', function () {
			if ( tile.getAttribute( 'data-anim' ) !== 'magnetic' ) {
				run();
			}
		} );
	} );
	var magTile = $( '.vvc-tile[data-anim="magnetic"]' );
	if ( magTile ) {
		preview( $( '.vvc-stage', magTile ), 'magnetic' );
	}
}( window, document ) );
