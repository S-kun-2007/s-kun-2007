/*
 * Draws the README hero (assets/hero-dark-vN.png and assets/hero-light-vN.png) with headless Chrome.
 * The fonts are loaded from tools/fonts, so the PNG looks the same on every machine.
 *
 *   node tools/render-hero.mjs
 *
 * The photo lives at private/photo.jpg (git-ignored) and is cropped by CROP below.
 * Without a photo the hero shows a circle with the initials. Set CHROME_PATH if Chrome is not in its usual place.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const BUILD = join(ROOT, 'tools', '.build')
const WIDTH = 936
const HEIGHT = 340
// Bump this when the picture changes: a new file name skips the GitHub image cache.
const VERSION = 2

const CHROME = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path))
if (!CHROME) throw new Error('Chrome not found. Set CHROME_PATH.')

// The original photo stays in private/ (git-ignored): it shows other people. Only the crop reaches the PNG.
const photo = ['photo.jpg', 'photo.jpeg', 'photo.png'].map((f) => join(ROOT, 'private', f)).find(existsSync)
const photoUrl = photo
  ? `data:image/${photo.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(photo).toString('base64')}`
  : null

// Crop in source pixels: both people, from the hair down to the race bibs.
const SOURCE = { width: 1204, height: 1600 }
const CROP = { x: 300, y: 190, w: 700, h: 550 }
const FRAME = { w: 360, h: 283 }
const SCALE = FRAME.h / CROP.h

const THEMES = {
  dark: {
    bg: '#14111f', edge: '#2a2540', ink: '#ffffff', soft: '#c9c2e0',
    prompt: '#f2b705', accent: '#8b6cf0', ring: '#8b6cf0', gap: '#14111f',
    face: '#2a2540', faceInk: '#b8a2ff',
  },
  light: {
    bg: '#f4f1e8', edge: '#cbc8d4', ink: '#16131f', soft: '#504b60',
    prompt: '#3e149f', accent: '#5522d6', ring: '#5522d6', gap: '#f4f1e8',
    face: '#e8e0fb', faceInk: '#3e149f',
  },
}

const page = (t) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
@font-face{font-family:Bricolage;font-weight:200 800;src:url("${pathToFileURL(join(ROOT, 'tools/fonts/bricolage-grotesque-latin-wght-normal.woff2')).href}")}
@font-face{font-family:Martian;font-weight:100 800;src:url("${pathToFileURL(join(ROOT, 'tools/fonts/martian-mono-latin-wght-normal.woff2')).href}")}
*{box-sizing:border-box;margin:0}
html,body{width:${WIDTH}px;height:${HEIGHT}px;background:transparent}
.hero{width:${WIDTH}px;height:${HEIGHT}px;border-radius:12px;background:${t.bg};border:1px solid ${t.edge};display:flex;align-items:center;padding:0 48px;gap:36px;overflow:hidden;font-family:Bricolage,sans-serif}
.copy{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
.prompt{font:600 13px/1 Martian,monospace;color:${t.prompt}}
h1{font:800 56px/1 Bricolage,sans-serif;letter-spacing:-.02em;color:${t.ink}}
.tag{font-size:19px;line-height:1.35;color:${t.soft};max-width:420px}
.cmd{font:400 13px/1 Martian,monospace;color:${t.accent}}
.cmd i{display:inline-block;width:8px;height:15px;background:#f2b705;margin-left:6px;vertical-align:-3px}
.face{width:196px;height:196px;border-radius:50%;flex:none;background:${t.face};border:4px solid ${t.ring};box-shadow:0 0 0 6px ${t.gap},0 0 0 8px #f2b705;display:flex;align-items:center;justify-content:center;overflow:hidden;font:800 64px/1 Bricolage,sans-serif;color:${t.faceInk}}
.face.photo{width:${FRAME.w + 8}px;height:${FRAME.h + 8}px;border-radius:18px;position:relative;display:block}
.face.photo img{position:absolute;max-width:none;width:${SOURCE.width * SCALE}px;height:${SOURCE.height * SCALE}px;left:${-CROP.x * SCALE}px;top:${-CROP.y * SCALE}px}
</style></head><body>
<div class="hero">
  <div class="copy">
    <div class="prompt">~/s-kun-2007 $ whoami</div>
    <h1>Santiago<br>Torregroza</h1>
    <div class="tag">Web developer. Fast, accessible sites and the systems behind them.</div>
    <div class="cmd">$ ship --small --often<i></i></div>
  </div>
  <div class="face${photoUrl ? ' photo' : ''}">${photoUrl ? `<img src="${photoUrl}" alt="">` : 'ST'}</div>
</div>
<script>document.fonts.ready.then(()=>{document.title='ready'})</script>
</body></html>`

mkdirSync(BUILD, { recursive: true })
mkdirSync(join(ROOT, 'assets'), { recursive: true })
for (const [name, theme] of Object.entries(THEMES)) {
  const file = join(BUILD, `hero-${name}.html`)
  writeFileSync(file, page(theme))
  execFileSync(
    CHROME,
    [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      '--default-background-color=00000000', '--virtual-time-budget=6000',
      '--force-device-scale-factor=2', `--window-size=${WIDTH},${HEIGHT}`,
      `--screenshot=${join(ROOT, 'assets', `hero-${name}-v${VERSION}.png`)}`,
      pathToFileURL(file).href,
    ],
    { stdio: 'ignore' },
  )
  console.log(`assets/hero-${name}-v${VERSION}.png`)
}
