# AGENTS.md — talizen/motion-skills

Public, free agent skills. Each skill is one technique taken apart from a finished Talizen Motion site (the "showcase"); the complete site stays a paid template on motion.talizen.com.

## Adding skills

- One technique per skill. Name it after what it does (`pool-caustics-background`), not after the template.
- Group skills by the site they come from in README.md ("<Site> techniques"), and list each one under its category too. Add a row to DEMOS.md.
- `SKILL.md`: frontmatter `name` equal to the folder name and a one-sentence `description` that says when to use it. Then a short, practical playbook: the idea, concrete values (sizes, durations, easing, limits), pitfalls, reduced motion, performance, a "Working example" section linking `demo/index.html`, `demo/PROMPT.md` and the preview image, and a "From the full site" section linking the live preview and the template page.
- `demo/index.html`: one file, no build step, CDN fonts allowed, fictional content unrelated to the source site. Show the single technique, not a copy of the template.
- Never paste a template's source wholesale. Write a reduced engine for the technique. Keep the template's tuned presets, page structure, copy and images out of this repository.
- `demo/PROMPT.md`: `## Minimal prompt`, `## Recreate the demo`, `## Remix prompt` with `{placeholders}`.
- Shared engines live once in a skill folder, registered in `scripts/sync-engines.mjs`, and are copied into demos between `// <name>` and `// </name>` markers. Edit the engine file, then run `npm run sync`.
- Run `npm run preview <skill-name>` to render `demo/preview.jpg` (1280 x 720, local Chrome), look at the result, then `npm run check`.

## Writing

Plain, confident English. Short paragraphs and lists. Concrete numbers over adjectives. No marketing language inside skills; one link to the template at the end is enough.

Do not add techniques copied from other companies' sites.
