// Takes a screenshot of every project's live demo (links.demo) with local Chrome
// and saves it as public/images/projects/<slug>/demo.png.
// Then run: python scripts/shrink-images.py  (makes the small .webp the site uses)
//
//   node scripts/screenshot-demos.mjs            all projects with a demo
//   node scripts/screenshot-demos.mjs menumate   only one project
//
// Streamlit apps: wake the app in a browser first and use the inner URL <app>/~/+/ .
// After a new screenshot, set `image: /images/projects/<slug>/demo.webp` in the project file.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p))
if (!CHROME) throw new Error('Chrome not found; set CHROME=<path to chrome>')

const only = process.argv[2]
const dir = join(root, 'content', 'projects')
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_'))) {
  const slug = f.replace(/\.md$/, '')
  if (only && slug !== only) continue
  const demo = /^\s+demo:\s*(https?:\/\/\S+)/m.exec(readFileSync(join(dir, f), 'utf8'))?.[1]
  if (!demo) continue
  const out = join(root, 'public', 'images', 'projects', slug)
  mkdirSync(out, { recursive: true })
  console.log(`→ ${slug}: ${demo}`)
  execFileSync(CHROME, [
    '--headless=new',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1440,900',
    '--virtual-time-budget=20000',
    `--screenshot=${join(out, 'demo.png')}`,
    demo,
  ], { stdio: 'inherit', timeout: 90_000 })
}
