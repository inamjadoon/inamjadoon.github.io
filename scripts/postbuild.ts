// After `vite build`: GitHub Pages + search-engine helpers.
//  - 404.html = index.html so unknown deep links still load the app
//  - .nojekyll so Pages serves files as-is
//  - a real dist/<route>/index.html for each project and hackathon, with its OWN
//    title, description, canonical and share tags (the block between
//    <!--seo-start--> and <!--seo-end--> in index.html is rewritten per page)
//  - sitemap.xml + robots.txt
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { splitFrontmatter } from '../src/content/parse'

const SITE = 'https://inamjadoon.github.io'
const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
const profile = JSON.parse(readFileSync(join(root, 'content', 'profile.json'), 'utf8'))
const template = readFileSync(join(dist, 'index.html'), 'utf8')

if (!template.includes('<!--seo-start-->')) throw new Error('index.html is missing <!--seo-start--> / <!--seo-end--> markers')

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** First paragraph of Markdown as plain text, trimmed to ~155 chars */
const plain = (md: string) => {
  const text = md
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith('#'))
    ?.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>]/g, '')
    .replace(/\s+/g, ' ') ?? ''
  return text.length > 158 ? `${text.slice(0, 155).replace(/\s+\S*$/, '')}…` : text
}

type Page = { path: string; title: string; description: string }

function head({ path, title, description }: Page) {
  const url = `${SITE}${path === '/' ? '/' : `${path}/`}`
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${path === '/' ? 'profile' : 'article'}" />`,
    `<meta property="og:site_name" content="${esc(profile.name)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${SITE}/og.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${SITE}/og.png" />`,
  ].join('\n    ')
}

const withHead = (page: Page) => template.replace(/<!--seo-start-->[\s\S]*?<!--seo-end-->/, `<!--seo-start-->\n    ${head(page)}\n    <!--seo-end-->`)

const entries = (dir: string) =>
  readdirSync(join(root, 'content', dir))
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => {
      const { data, body } = splitFrontmatter(readFileSync(join(root, 'content', dir, f), 'utf8'))
      return { slug: f.replace(/\.md$/, ''), data: data as Record<string, string>, body }
    })

const who = profile.name as string
const home: Page = {
  path: '/',
  title: `${who}${profile.alternateName ? ` (${profile.alternateName})` : ''} | AI & Software Engineer`,
  description: `${who}${profile.alternateName ? ` (${profile.alternateName})` : ''}, AI & Software Engineer from ${profile.location}. ${profile.statement}`,
}
const pages: Page[] = [
  ...entries('projects').map(({ slug, data }) => ({
    path: `/projects/${slug}`,
    title: `${data.title.split(': ')[0]} | ${who}`,
    description: data.summary,
  })),
  ...entries('hackathons').map(({ slug, data, body }) => ({
    path: `/hackathons/${slug}`,
    title: `${data.title} | ${who}`,
    description: plain(body) || `${data.title}: ${who}'s hackathon entry.`,
  })),
]

writeFileSync(join(dist, 'index.html'), withHead(home))
// 404 and /cv keep the home tags (the CV page is out of scope until the new recruiter CV)
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'))
mkdirSync(join(dist, 'cv'), { recursive: true })
copyFileSync(join(dist, 'index.html'), join(dist, 'cv', 'index.html'))
for (const p of pages) {
  mkdirSync(join(dist, p.path), { recursive: true })
  writeFileSync(join(dist, p.path, 'index.html'), withHead(p))
}
writeFileSync(join(dist, '.nojekyll'), '')

const today = new Date().toISOString().slice(0, 10)
// /cv is left out: it reuses the home tags until the new recruiter CV page exists
const urls = ['/', ...pages.map((p) => p.path)]
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u === '/' ? '/' : `${u}/`}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`✓ postbuild: ${pages.length + 1} pages with their own tags, 404.html, sitemap (${urls.length} urls), robots.txt`)
