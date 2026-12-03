# Motion Skills

Agent skills for building motion-heavy websites with **Claude Code**, **Codex**, **Cursor** and other AI coding agents: live WebGL backgrounds, scroll-driven scenes, oversized type and the interactions that hold them together.

Every skill is taken apart from a finished site on [Talizen Motion](https://motion.talizen.com). The site is the showcase; each skill is one technique from it, with a short playbook, a small runnable demo and a prompt you can paste.

## Install

Give your agent this repository and ask it to install the skills you want, or run:

```bash
npx --yes skills add talizen/motion-skills -g -y                                   # all skills
npx --yes skills add talizen/motion-skills --skill pool-caustics-background -g -y  # one skill
```

Add `-a claude-code`, `-a codex` or `-a cursor` to target one agent. Omit `-g` to install into the current project only. Then ask:

```text
Use $pool-caustics-background to put live water behind my spa landing page.
```

## Stillwater techniques

[Stillwater](https://qe17vrecn8eq.site.talizen.com/) is a pool hotel site with one live water shader behind every page. Three techniques from it:

![Lido Nine, Open Water Club and Salt House demos](assets/stillwater-techniques.jpg)

1. **[Pool Caustics Background](skills/webgl/pool-caustics-background/SKILL.md)** — One raw WebGL canvas of pool-floor light behind the whole page; each section asks for its own water.
2. **[Switch the Scene from the Headline](skills/interaction/switch-scene-from-headline/SKILL.md)** — Oversized words are the hero's control: pick one and the background and detail card change.
3. **[Scroll Through the Day](skills/scroll/scroll-time-of-day/SKILL.md)** — A pinned section where scroll moves a clock from dawn to night and the light follows.

Want the whole site? The [complete Stillwater template](https://motion.talizen.com/templates/stillwater-pool-hotel-landing) has four hotels, eight water looks, house pages and booking.

## All skills

### Design
- [Motion Landing Rules](skills/design/motion-landing-rules/SKILL.md) — Type over moving backgrounds, timing, scroll, performance and reduced motion for one-effect landing pages, plus a copy-paste prompt.

### WebGL
- [Pool Caustics Background](skills/webgl/pool-caustics-background/SKILL.md) — Live pool caustics behind a whole page, with per-section looks.

### Interaction
- [Switch the Scene from the Headline](skills/interaction/switch-scene-from-headline/SKILL.md) — Huge words that change the background and swap a detail card.

### Scroll
- [Scroll Through the Day](skills/scroll/scroll-time-of-day/SKILL.md) — Pinned dawn-to-night section with giant numerals and changing light.

Browse every demo with its prompts in [DEMOS.md](DEMOS.md).

## Run a demo

Demos are single HTML files with no build step:

```bash
python3 -m http.server 4173 -d skills/webgl/pool-caustics-background/demo
```

## Folder contract

```text
skills/<category>/<skill-name>/
  SKILL.md          # frontmatter + playbook, required
  demo/
    index.html      # one file, no build, fictional content
    PROMPT.md       # minimal, recreate and remix prompts
    preview.jpg     # 1280 x 720 browser screenshot
  *.js              # optional engine shared with demos
```

`npm run sync` copies shared engines into demos, `npm run preview` renders every `preview.jpg` with local Chrome, and `npm run check` validates the contract.

## More

- [Talizen Motion](https://motion.talizen.com) — the complete templates and WebGL tools these skills come from.
- [talizen/skills](https://github.com/talizen/skills) — skills for building and editing sites on Talizen.

MIT licensed. Demo content is fictional.
