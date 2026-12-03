#!/usr/bin/env node
// Demos stay single-file. Shared engines live once in a skill folder and are copied into every
// demo between marker comments:  // <name>  ...  // </name>
// Usage: node scripts/sync-engines.mjs   (run after editing an engine file)
import { readFile, readdir, writeFile } from "node:fs/promises"
import { join, relative } from "node:path"

const ROOT = new URL("..", import.meta.url).pathname
const ENGINES = {
  "caustics-lite": "skills/webgl/pool-caustics-background/caustics-lite.js",
}

async function* demos(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* demos(p)
    else if (e.name === "index.html" && p.includes("/demo/")) yield p
  }
}

let changed = 0
for await (const file of demos(join(ROOT, "skills"))) {
  let html = await readFile(file, "utf8")
  const before = html
  for (const [name, src] of Object.entries(ENGINES)) {
    const code = (await readFile(join(ROOT, src), "utf8")).trimEnd()
    const re = new RegExp(`// <${name}>[\\s\\S]*?// </${name}>`)
    if (re.test(html)) html = html.replace(re, () => `// <${name}> (copied from ${src} by scripts/sync-engines.mjs)\n${code}\n// </${name}>`)
  }
  if (html !== before) {
    await writeFile(file, html)
    changed++
    console.log(`synced ${relative(ROOT, file)}`)
  }
}
console.log(changed ? `${changed} demo(s) updated` : "all demos up to date")
