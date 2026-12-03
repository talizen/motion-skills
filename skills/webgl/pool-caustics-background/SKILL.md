---
name: pool-caustics-background
description: Put live pool-floor caustics behind a whole page with one raw WebGL canvas, and let each section ask for its own water colour and light. Use for hotel, spa, swim, wellness or summer product sites that need water without a video.
---

# Pool caustics background

One fixed canvas sits behind every section. Sections don't own the water; they ask for a look when they reach the middle of the screen, and the water eases into it. That is what makes the page feel like one place instead of a stack of backgrounds.

## Draw the light, not the water

Caustics are the bright net sunlight makes on a pool floor. Draw only that, in one fragment pass:

- Two drifting Voronoi networks, edges from `F2 - F1`. The second at 1.7x scale and 1.2x speed. Where the two cross, multiply them: those knots are what read as real refracted light.
- Bend both with two octaves of slow noise. Without the finer octave the cells look like polygons.
- Vary the line width along each line with another noise, so some light is focused and some diffuse.
- Sample red, green and blue 0.02 apart. The brightest lines split into faint colour, the way real caustics do.
- Add faint tile grout bent by the same noise at a tenth of the strength, and squeeze the cells toward the top so the floor recedes.

Add one-step dither (`±0.5/255`) at the end. Dark teal gradients band badly without it.

## Give every section a look

A look is six numbers: water colour, light colour, cell scale, speed, brightness. Keep three to five looks per site and name them after something real: noon saltwater, cenote green, night. Ease colours and scale with `1 - exp(-dt * 2.6)` so the change is frame-rate independent. Integrate speed into a phase instead of multiplying time by it, or the water jumps whenever speed changes.

Use an IntersectionObserver with `rootMargin: "-50% 0px -50% 0px"`: the section holding the middle of the screen wins. Send a ripple from the centre on each change; it tells the visitor the water reacted.

## Keep text readable

Text sits on the water, so the shader has to make room for it:

- Hero: darken the left column where the headline sits and brighten toward the right.
- Small text cards: shade a soft pocket under the card (`setPocket`), aimed at the card's centre and re-aimed on resize.
- Long copy: switch to an even vignette, or put the copy on an opaque section.

Never place body text over the brightest knots. Check with the light at its busiest look.

## Performance

Cap the pixel ratio at 1.5, and at 1 on screens narrower than 768 px; the lines are soft, nobody sees the difference. Size the canvas from `100lvh` so mobile toolbars sliding in and out don't force a resize. Stop drawing when the tab is hidden, and when an opaque section covers the whole screen. With reduced motion, freeze the phase and snap between looks without ripples. Without WebGL the function returns null: keep a dark background colour on the page.

## Working example

Open [Lido Nine](demo/index.html), a public bathhouse page. Scroll: the water changes from noon saltwater to a green basin to night blue, and pauses under the paper-coloured Visit section (watch the badge). The engine is [caustics-lite.js](caustics-lite.js): about 200 lines, no dependencies. Recreation and remix prompts are in [PROMPT.md](demo/PROMPT.md).

![Lido Nine: caustics behind the hero headline](demo/preview.jpg)

## From the full site

This is the water from [Stillwater](https://qe17vrecn8eq.site.talizen.com/), a four-house pool hotel site. The [complete template](https://motion.talizen.com/templates/stillwater-pool-hotel-landing) adds eight tuned looks, night pool lamps, house pages and booking.
