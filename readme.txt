=== Vivicon – Icon & Button Animations for Any Page Builder ===
Contributors: johnpmandawe
Tags: icon animation, hover effects, animation, elementor, page builder
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Animate icons and buttons in Elementor, Gutenberg, Divi, Bricks or any page builder. Add hover, scroll and attention effects without code.

== Description ==

**Vivicon adds icon animations and button hover effects to your whole site from one settings page.** Pick which icons or buttons to animate, choose when the animation plays (hover, scroll, click, page load, loop or every few seconds) and select one of 25 animations. Vivicon applies the rule everywhere, so you don't have to edit pages one by one.

It works with **Elementor, Gutenberg (the block editor), Divi, Beaver Builder, Bricks, Oxygen, Kadence Blocks, Font Awesome, Dashicons** and any theme. For anything else, you can enter a custom CSS selector.

Vivicon uses **global rules**: one rule like "wiggle every icon when its card is hovered" covers every page on your site. Vivicon ships with that rule turned on, so icons start animating as soon as you activate the plugin.

= Why Vivicon? =

* **Works with every page builder.** Smart targets find icons and buttons from all the major builders at once.
* **Global rules.** Animate hundreds of icons with one setting. Add up to 50 rules.
* **25 animations, all free.** Wiggle, shake, swing, tada, jello, rubber band, heartbeat, pulse, bounce, wobble, flash, spring pop, bell ring, spin, flip, float, fade in, fade in up, zoom in, slide in left and right, rotate in, drop in, **SVG line draw** and **magnetic hover**.
* **7 triggers.** Hover the element, hover its card or widget, scroll into view, page load, click or tap, repeat every few seconds, or loop continuously.
* **SVG line-draw effect.** SVG icons trace their outline and then fill in.
* **Magnetic hover.** Icons and buttons move slightly toward the cursor.
* **Lightweight.** Uses vanilla JavaScript (no jQuery or other libraries). The script and stylesheet are a few kilobytes each, and animations run on CSS transforms and opacity, which the GPU handles.
* **Keeps your design intact.** Animations use the individual `rotate`, `scale` and `translate` CSS properties, so rotations and positions you set in your builder are preserved.
* **Accessible.** Visitors who turn on "reduce motion" in their operating system see no animations. You can also switch animations off on mobile.
* **Live previews.** Preview each rule in the settings page and browse every animation in the gallery.
* **Class Builder.** Build a class like `vvc-hover-tada`, copy it and paste it into any widget's CSS class field to animate just that element.
* **Shortcode.** Use `[vivicon]` to animate any content in posts, pages or widgets.
* **Handles dynamic content.** Popups, sliders, AJAX-loaded content and live builder editors are picked up automatically.
* **Private.** No tracking, no external requests, no ads and no account needed.

= Supported page builders and icon sets =

* Elementor (icons, icon boxes, icon lists, social icons, button icons, buttons)
* Gutenberg / block editor (social icons, buttons)
* Divi
* Beaver Builder
* Bricks Builder
* Oxygen Builder
* Kadence Blocks
* Font Awesome (font and SVG versions)
* Dashicons
* Any other theme or builder, using a custom CSS selector or the Class Builder

= Three ways to animate =

1. **Global rules** (Vivicon → Animation Rules). Choose a target, such as "All icons", "All buttons", a specific builder or a custom selector. Then choose a trigger and an animation.
2. **CSS classes.** Paste a class such as `vvc-hover-wiggle` or `vvc-scroll-fade-in-up` into the CSS class field of any widget, block or module. Add `vvc-icons` to animate only the icons inside it.
3. **Shortcode.** Write `[vivicon animation="tada" trigger="hover"]Your content[/vivicon]`.

= Popular uses =

* Make Elementor icon boxes wiggle or pop when hovered
* Ring a bell icon every few seconds to draw attention to notifications or offers
* Pulse a call-to-action button every 5 seconds
* Fade feature icons in as visitors scroll down the page
* Draw SVG icons line by line in a hero section
* Add a magnetic hover effect to social icons and buttons

= Class reference =

* `vvc-{trigger}-{animation}`: the main class, for example `vvc-card-ring`
* Triggers: `hover`, `card`, `scroll`, `load`, `click`, `every`, `loop`
* `vvc-dur-600`: duration in milliseconds
* `vvc-delay-200`: delay in milliseconds
* `vvc-int-5`: seconds between plays (used with `every`)
* `vvc-icons`: animate the icons inside the element instead of the element itself

= Shortcode attributes =

* `animation`: any animation key, such as `wiggle`, `pulse`, `fade-in-up` or `draw` (default: `wiggle`)
* `trigger`: `hover`, `card`, `scroll`, `load`, `click`, `every` or `loop` (default: `hover`)
* `duration`: milliseconds, 100–10000
* `delay`: milliseconds, 0–10000
* `interval`: seconds between plays when `trigger="every"`, 1–60
* `icons`: `yes` animates only the icons inside the content
* `tag`: `span` (default) or `div`

= For developers =

* Call `Vivicon.scan()` in JavaScript after injecting content that the automatic watcher does not catch.
* Call `Vivicon.apply( element, { a: 'tada', t: 'hover', dur: 900 } )` to animate an element directly.
* Use the `vivicon_target_presets` PHP filter to add your own targets to the dropdown. Each item is `key => array( label, group, css_selector )`.

== Installation ==

1. In your dashboard, go to **Plugins → Add New**, search for **Vivicon**, then click **Install Now** and **Activate**.
2. Or upload the `vivicon` folder to `/wp-content/plugins/` and activate it on the **Plugins** screen.
3. Open **Vivicon** in the admin menu. A default rule already wiggles every icon when its card is hovered.
4. Adjust the rules or add new ones, click **Save changes**, then view your site.

== Frequently Asked Questions ==

= Does Vivicon work with Elementor? =

Yes. Choose the "Elementor icons" or "Elementor buttons" target, or use "All icons". You can also paste a class from the Class Builder into **Advanced → CSS Classes** of any Elementor widget.

= Does it work with Gutenberg, Divi, Bricks, Beaver Builder or Oxygen? =

Yes. Each one has its own target preset, and the "All icons" and "All buttons" targets cover all of them at once. For other builders and themes, use a custom CSS selector.

= Will it slow down my site? =

No. Vivicon loads one small stylesheet and one small deferred script with no dependencies. Animations run on CSS transforms and opacity, which are the cheapest properties for a browser to animate.

= Why doesn't the line-draw animation work on my icon? =

Line draw needs SVG icons. Font icons (an `<i>` tag rendered by an icon font) have no outline to trace, so they automatically use the Spring pop animation instead. In Elementor, keep the "Inline Font Icons" performance feature enabled to get SVG icons.

= An icon matches two rules. Which one wins? =

The first matching rule, from top to bottom. Use the arrow buttons to reorder rules. Classes added directly to an element always take priority over rules.

= Can I animate a single element only? =

Yes. Use the Class Builder tab to build a class, then paste it into that element's CSS class field in your page builder.

= Can I turn animations off for visitors who prefer less motion? =

Yes, and it is on by default. Visitors who enabled "reduce motion" in their operating system won't see animations. You can also disable animations on mobile under **Settings**.

= Does Vivicon collect any data? =

No. Vivicon makes no external requests, sets no cookies and stores only its settings in your WordPress database. Those settings are removed when you delete the plugin.

== Changelog ==

= 1.0.0 =
* Initial release: 25 animations, 7 triggers, global rules, smart targets for all major page builders, SVG line draw, magnetic hover, Class Builder, animation gallery, `[vivicon]` shortcode and reduced-motion support.

== Upgrade Notice ==

= 1.0.0 =
Initial release.
