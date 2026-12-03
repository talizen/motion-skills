#!/usr/bin/env node
// Render demo/preview.jpg (1280 x 720) for every skill demo with the local Chrome.
// WebGL needs a real GPU-backed browser, so this drives the installed Chrome headless.
//
// Usage: node scripts/preview.mjs [skill-name ...]     (default: every demo)
// Set CHROME=/path/to/chrome to use another browser.
import puppeteer from "puppeteer-core"
import { existsSync } from "node:fs"
import { readdir } from "node:fs/promises"
import { basename, dirname, join, relative } from "node:path"
import { pathToFileURL } from "node:url"

const ROOT = new URL("..", import.meta.url).pathname
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

// What to do before the shot, per skill. Default: wait for fonts and the entrance.
const SHOTS = {
  "switch-scene-from-headline": { wait: 2200, js: `document.querySelectorAll('.picks button')[1].click()`, after: 1500 },
  "scroll-time-of-day": { wait: 1200, js: `const d=document.getElementById('day');scrollTo(0,d.offsetTop+(d.offsetHeight-innerHeight)*0.62)`, after: 2600 },
}

async function* demos(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* demos(p)
    else if (e.name === "index.html" && basename(dirname(p)) === "demo") yield p
  }
}

const only = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--use-angle=metal", "--enable-gpu", "--hide-scrollbars"] })
try {
  for await (const file of demos(join(ROOT, "skills"))) {
    const skill = basename(dirname(dirname(file)))
    if (only.length && !only.includes(skill)) continue
    const shot = { wait: 2500, after: 0, ...SHOTS[skill] }
    const page = await browser.newPage()
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 })
    await page.goto(pathToFileURL(file).href, { waitUntil: "networkidle0" })
    await page.evaluate(() => document.fonts.ready)
    await new Promise((r) => setTimeout(r, shot.wait))
    if (shot.js) await page.evaluate(shot.js)
    if (shot.after) await new Promise((r) => setTimeout(r, shot.after))
    const out = join(dirname(file), "preview.jpg")
    await page.screenshot({ path: out, type: "jpeg", quality: 86 })
    await page.close()
    console.log(`${existsSync(out) ? "wrote" : "FAILED"} ${relative(ROOT, out)}`)
  }
} finally {
  await browser.close()
}
