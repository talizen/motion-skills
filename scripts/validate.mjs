#!/usr/bin/env node
// Check every skill against the folder contract in AGENTS.md. Exits 1 on any problem.
import { existsSync } from "node:fs"
import { readFile, readdir } from "node:fs/promises"
import { basename, dirname, join, relative, resolve } from "node:path"

const ROOT = new URL("..", import.meta.url).pathname
const problems = []
const fail = (file, msg) => problems.push(`${relative(ROOT, file)}: ${msg}`)

async function* skills(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* skills(p)
    else if (e.name === "SKILL.md") yield p
  }
}

const readme = await readFile(join(ROOT, "README.md"), "utf8")
const demosMd = await readFile(join(ROOT, "DEMOS.md"), "utf8")
let count = 0
for await (const file of skills(join(ROOT, "skills"))) {
  count++
  const dir = dirname(file)
  const name = basename(dir)
  const text = await readFile(file, "utf8")
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/)
  if (!fm) fail(file, "missing frontmatter")
  else {
    if (fm[1].match(/^name:\s*(.+)$/m)?.[1].trim() !== name) fail(file, `frontmatter name must be "${name}"`)
    const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1].trim() ?? ""
    if (desc.length < 40 || desc.length > 400) fail(file, "description should be 40–400 characters")
  }
  // every relative link must resolve
  for (const [, href] of text.matchAll(/\]\(([^)#\s]+)\)/g)) {
    if (/^[a-z]+:/.test(href)) continue
    if (!existsSync(resolve(dir, href))) fail(file, `broken link ${href}`)
  }
  const rel = relative(ROOT, file)
  if (!readme.includes(rel)) fail(file, "not listed in README.md")
  if (existsSync(join(dir, "demo"))) {
    for (const f of ["index.html", "PROMPT.md", "preview.jpg"]) if (!existsSync(join(dir, "demo", f))) fail(file, `demo/${f} missing`)
    if (!demosMd.includes(rel)) fail(file, "demo not listed in DEMOS.md")
    const prompt = existsSync(join(dir, "demo/PROMPT.md")) ? await readFile(join(dir, "demo/PROMPT.md"), "utf8") : ""
    for (const h of ["## Minimal prompt", "## Recreate the demo", "## Remix prompt"]) if (!prompt.includes(h)) fail(file, `PROMPT.md needs "${h}"`)
    const html = existsSync(join(dir, "demo/index.html")) ? await readFile(join(dir, "demo/index.html"), "utf8") : ""
    if (/<script[^>]+src=["'](?!https:)/.test(html)) fail(file, "demo loads a local script; keep it single-file")
    if (/\/\/ <([a-z-]+)>\s*\n\s*\/\/ <\/\1>/.test(html)) fail(file, "empty engine block; run npm run sync")
    if (!/prefers-reduced-motion/.test(html)) fail(file, "demo ignores prefers-reduced-motion")
  }
}

if (problems.length) {
  console.error(problems.map((p) => `✖ ${p}`).join("\n"))
  process.exit(1)
}
console.log(`✔ ${count} skills ok`)
