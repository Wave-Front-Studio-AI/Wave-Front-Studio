// Renders the pictures behind "Follow one lead" (src/components/LeadStory.jsx and
// src/three/leadScene.js) from scripts/lead-screens/screens.html.
//   node scripts/make-lead-screens.mjs
// Needs Google Chrome; set CHROME to its path if it is somewhere unusual.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((path) => path && existsSync(path))
if (!CHROME) throw new Error('Google Chrome not found. Set CHROME to its path.')

const root = resolve(import.meta.dirname, '..')
const out = resolve(root, 'public/images/story')
const names = ['1a', '1b', '2a', '2b', '3a', '3b', '4a', '4b', '5a', '5b']
const WIDTH = 900
const HEIGHT = 1200
const STEP = HEIGHT + 40

await mkdir(out, { recursive: true })
const sheet = join(tmpdir(), `wf-lead-screens-${process.pid}.png`)
execFileSync(CHROME, [
  '--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--default-background-color=00000000',
  '--virtual-time-budget=4000', `--screenshot=${sheet}`, `--window-size=${WIDTH},${STEP * names.length}`,
  pathToFileURL(resolve(root, 'scripts/lead-screens/screens.html')).href,
], { stdio: 'ignore' })

for (const [index, name] of names.entries()) {
  const cut = sharp(sheet).extract({ left: 0, top: index * STEP, width: WIDTH, height: HEIGHT })
  await cut.clone().webp({ quality: 82, alphaQuality: 100 }).toFile(resolve(out, `${name}.webp`))
  // A smaller copy of the finished state for the phone layout.
  if (name.endsWith('b')) await cut.clone().resize({ width: 520 }).webp({ quality: 80, alphaQuality: 100 }).toFile(resolve(out, `${name}-520.webp`))
}
await rm(sheet, { force: true })
console.log(`Wrote ${names.length} screens to public/images/story`)
