---
name: switch-scene-from-headline
description: Turn a short list of oversized words into the hero's control. Picking one changes the live background and swaps a detail card, with a ripple from behind the card. Use for hero sections that offer two to five places, products, plans or moods.
---

# Switch the scene from the headline

The choices are the headline. Three or four words, set huge, the active one bright and the rest dimmed. Clicking one changes everything behind it: the background scene, and a small card with the facts. No tabs, no carousel arrows.

## Set the words

- Two to five options, one or two words each. Place names, product names, moods. If an option needs a sentence, this is the wrong pattern.
- Size them like a display heading: `clamp(56px, min(8.2vw, 12.5svh), 116px)`, weight 500, tracking around `-0.045em`, line height `0.92`. Cap by viewport height too, or the last word falls off a short laptop screen.
- Active at full colour, inactive at about 38%, hover at 60%. Animate only the colour, 600 ms.
- Real buttons in a `role="group"` with `aria-pressed`. A visible focus ring offset from the letters.

Keep the real headline above them, smaller and in a serif, so the page still says what it is before anyone clicks.

## Change the scene

The background must change in a way the visitor can follow. Ease the scene's colours and parameters over about a second instead of cutting. Start a ripple, a light sweep or a pulse **from behind the detail card**, not from the cursor: it pulls the eye to where the new facts will appear. Compute the card's centre in viewport units at click time.

If the scene is a shader, the options map to presets. If it is photography, crossfade two stacked images with a slight scale (1.06 → 1). The words-as-control pattern stays the same.

## Swap the card

The card holds the name, place, one line of facts, a price and one action. Swap it in two steps:

1. Blur the old text out: opacity 0, `blur(6px)`, 4 px down, 450 ms.
2. After 280 ms replace the text, then blur it back in.

Don't crossfade two cards on top of each other; the overlapping text is unreadable. Announce the new choice through a polite live region. Keep the card's small text off the brightest part of the background: give it a shaded pocket or a text shadow.

## Entrance

On load, blur everything in once: header, headline, lede, word list, card, 90 ms apart, 1.1 s each. Wait two animation frames before adding the class so the first paint is the hidden state. With reduced motion, skip the entrance and swap the card instantly.

## Working example

Open [Open Water Club](demo/index.html), a guided-swim hero. Click Bled, Cenote and Fjord: the water changes colour and pace, the ripple starts behind the card, and the card swaps without overlap. Prompts are in [PROMPT.md](demo/PROMPT.md). The water engine comes from [pool-caustics-background](https://github.com/talizen/motion-skills/blob/main/skills/webgl/pool-caustics-background/SKILL.md).

![Open Water Club with Cenote selected](demo/preview.jpg)

## From the full site

This is the hero of [Stillwater](https://qe17vrecn8eq.site.talizen.com/), where the four words are four hotels and each has its own pool. Get the [complete template](https://motion.talizen.com/templates/stillwater-pool-hotel-landing).
