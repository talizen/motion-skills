---
name: motion-landing-rules
description: House rules for landing pages built around one live WebGL, particle or shader effect. Covers type over moving backgrounds, timing, scroll, performance, reduced motion and the checks to run before calling it done. Use when building or reviewing any motion-heavy landing page.
---

# Motion landing rules

A motion landing page is one live effect and good type on top of it. Most of them fail the same ways: text you can't read over the effect, five effects competing, a laptop fan at full speed, and a page that breaks when you scroll back up. These rules prevent that.

## One effect, many states

- One live effect per page. Sections don't add new effects; they ask the same one for a different state: colour, density, shape, speed.
- Change states when a section holds the middle of the screen (`rootMargin: "-50% 0px -50% 0px"`). Ease every change over 0.8–1.2 s. Never cut.
- When the state changes because of a click, start the motion from where the eye should go next, not from the cursor.

## Type comes first

- Nothing under 12 px. Small text over a moving background gets a text shadow (`0 1px 12px` of the background colour) or a shaded pocket in the effect.
- Keep a calm column for the headline: darken or thin the effect where the headline sits. Test it on the effect's brightest state.
- One display face and one text face. A serif or a characterful grotesk for display; don't use the framework default for headlines.
- Display sizes are big and capped by height too: `clamp(min, min(Nvw, Msvh), max)`. A 1280 x 720 laptop is the screen that breaks first.
- Huge numerals with `tabular-nums` and tight line height (0.86–0.92) carry a section on their own.

## Timing

- Ease `cubic-bezier(0.22, 1, 0.36, 1)` for almost everything.
- Entrance: opacity, `blur(10–12px)` and 10–12 px of travel, 1.1 s, staggered 90 ms. Once.
- Swapping text in place: blur out, replace after ~280 ms, blur in. Never overlap two blocks of text.
- Hover: colour only, 500–600 ms.

## Scroll

- Pinned sections: one screen of scroll per moment, three to five moments, `svh` units.
- Everything driven by scroll must run backwards correctly. Scroll back up and check.
- Read scroll in one requestAnimationFrame per event. Use `transform` for progress bars.

## Performance

- Cap pixel ratio at 1.5 on desktop and 1–1.25 on phones. Soft effects lose nothing.
- Scale particle counts and shader octaves with the device; measure, don't guess.
- Stop rendering when the tab is hidden, when the effect is scrolled away, and when an opaque section covers it.
- Ship a plain background colour behind the canvas for when WebGL is missing.

## Reduced motion

Freeze the effect on a good-looking frame, snap between states, and show every piece of text without an entrance. Don't just slow things down.

## Before you call it done

Check a 1280 x 720 laptop, a 390 px phone, reduced motion, a hidden tab, scrolling back up, keyboard focus on every control, and the effect's brightest state behind every line of text.

## Copy-paste prompt

```text
- Use one live {effect} for the whole page; each section asks it for a different state.
- Minimum font size 12px. Pair {display face} with {text face}.
- Oversized headings in the hero and footer, capped by viewport height.
- Keep the headline column calm: darken the {effect} behind it.
- Blur each element in once, 1.1s, 90ms apart.
- Swap text by blurring out, replacing after 280ms, blurring back in.
- Pinned scroll: one screen per moment, reversible.
- Cap pixel ratio at 1.5 (1 on phones); pause when hidden or covered.
- Reduced motion: freeze on a good frame, show everything.
- Test at 1280x720 and 390px with the effect at its brightest.
```

## Where these come from

These are the rules behind the [Talizen Motion](https://motion.talizen.com) templates. See them applied in [Stillwater](https://qe17vrecn8eq.site.talizen.com/) and in the other skills in this repository.
