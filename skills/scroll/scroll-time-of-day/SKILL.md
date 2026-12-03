---
name: scroll-time-of-day
description: Pin a section for several screens and let scroll move a clock through the day, with giant numerals, copy and the background light changing at each stop. Use to show how one place, product or space changes from morning to night.
---

# Scroll through the day

One section, four screens tall. Its stage sticks to the viewport while scroll moves the clock from early morning to late night. At each stop the giant time, the copy and the light behind it change together. It turns "it's beautiful at every hour" into something the visitor does with their own scroll.

## Pin the stage

- Section `height: 400svh`, stage inside `position: sticky; top: 0; height: 100svh`. One screen of scroll per moment.
- Progress: `p = clamp(-rect.top / (rect.height - innerHeight), 0, 1)`. Read it in one requestAnimationFrame per scroll event, never on every event.
- Moment index: `floor(p * count)`, clamped to the last one.
- Four moments is right. Three feels short; six turns into a slideshow.

Use `svh`, not `vh`, so mobile toolbars don't stretch the section mid-scroll.

## Change three things at once

1. **The time.** Set it enormous: `clamp(120px, 21vw, 300px)`, serif, tabular numerals, line height 0.86. Stack all four in one box and switch between them: the leaving one goes 24 px up and blurs, the next comes from 24 px below. 900 ms. Direction matters; scrolling back must reverse it.
2. **The copy.** A short title and one sentence. Crossfade with a 6 px blur, 700 ms. Keep a fixed minimum height so the layout never jumps.
3. **The light.** Each moment carries its own scene preset: pink and slow at dawn, hard white at noon, amber at golden hour, dim at night. Ease to it; no ripple, because nothing was dropped in the water. Only drive the background while the section holds the middle of the screen, or it fights the sections around it.

## Show where you are

A one-pixel track at the bottom with a bar scaled by `p` (`transform: scaleX(p)`, origin left). Under it, the four times as buttons. Clicking one scrolls to the middle of that moment's stretch: `top + span * ((i + 0.5) / count)`. Add a counter (`03 / 04`) top right and a polite live region with the current time and title.

Give the left side a soft dark gradient so the numerals hold up against the brightest light.

## Working example

Open [Salt House](demo/index.html), a rooftop pool. Scroll through the pinned day: 06:40 first light, 13:00 high sun, 19:20 golden hour, 22:30 night swim. Use the time buttons to jump. Prompts are in [PROMPT.md](demo/PROMPT.md). The water engine comes from [pool-caustics-background](https://github.com/talizen/motion-skills/blob/main/skills/webgl/pool-caustics-background/SKILL.md); any scene with presets works.

![Salt House at 19:20, golden hour](demo/preview.jpg)

## From the full site

This is the "A day by the water" section of [Stillwater](https://qe17vrecn8eq.site.talizen.com/), which also crossfades a photo for each hour. Get the [complete template](https://motion.talizen.com/templates/stillwater-pool-hotel-landing).
