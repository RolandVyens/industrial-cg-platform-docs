import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(scriptDir, '../..')
const docsRoot = path.join(repoRoot, 'docs')
const distRoot = path.join(docsRoot, '.vitepress/dist')
const lastmodFile = path.join(docsRoot, '.vitepress/git-lastmod.json')

const errors = []

function walkFiles(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.vitepress' || entry.name === 'node_modules') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkFiles(full, exts, out)
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full)
    }
  }
  return out
}

// ---------------------------------------------------------------------------
// Gate A: Factual redlines across docs/**/*.md and docs/public/llms*.txt
// ---------------------------------------------------------------------------
const contentFiles = walkFiles(docsRoot, ['.md', '.txt']).filter((full) => {
  const rel = path.relative(docsRoot, full).replace(/\\/g, '/')
  return rel.endsWith('.md') || rel === 'public/llms.txt' || rel === 'public/llms-full.txt'
})
const trackingJsonPath = path.join(docsRoot, 'feature-tracking.data.json')
if (fs.existsSync(trackingJsonPath)) {
  contentFiles.push(trackingJsonPath)
}

const gpl2Allowlist = new Set([
  'en/industrial-cg-platform/about/index.md',
  'zh/industrial-cg-platform/about/index.md',
  'fr/industrial-cg-platform/about/index.md',
])

const faqPages = []

for (const full of contentFiles) {
  const rel = path.relative(docsRoot, full).replace(/\\/g, '/')
  const raw = fs.readFileSync(full, 'utf8')
  const lines = raw.split(/\r?\n/)

  const isHistorical = rel.includes('/releases/') || rel.includes('/blog/posts/')
  let inFence = false
  let htmlDepth = 0

  lines.forEach((line, idx) => {
    const lineNo = idx + 1
    if (/\bcuda\b/i.test(line)) {
      errors.push(`[CUDA] docs/${rel}:${lineNo} mentions CUDA (platform supports NVIDIA RTX OptiX + CPU only)`)
    }
    if (/Rocky Linux 9|\bRocky 9\b/i.test(line)) {
      errors.push(`[LINUX] docs/${rel}:${lineNo} mentions stale "Rocky Linux 9" (Linux Beta uses Rocky Linux 8.10 / EL8 baseline)`)
    }
    if (!gpl2Allowlist.has(rel) && /GPL-2\.0|\bGPL\s*v2\b/i.test(line)) {
      errors.push(`[LICENSE] docs/${rel}:${lineNo} mentions GPL-2.0 (platform license is GPL-3.0-or-later)`)
    }

    if (rel.endsWith('.md')) {
      if (/^\s*```/.test(line)) {
        inFence = !inFence
        return
      }
      if (inFence) return

      if (/\]\(\.\.?\/[^)]+\)/.test(line)) {
        errors.push(`[LINKS] docs/${rel}:${lineNo} uses a relative link (use absolute /en/... paths per 03-code-pitfalls.md)`)
      }

      if (htmlDepth > 0 && line.trim() === '') {
        errors.push(`[HTML] docs/${rel}:${lineNo} has an empty line inside a raw HTML block (03-code-pitfalls.md)`)
      }
      const opens = (line.match(/<(div|article|section|figure)\b[^>]*>/gi) || []).length
      const closes = (line.match(/<\/(div|article|section|figure)>/gi) || []).length
      htmlDepth = Math.max(0, htmlDepth + opens - closes)

      if (!isHistorical && /holdout\s+re-?renders?|re-?render\s+holdouts?|(?:反复|无需|免)重渲[^\s，。|]*遮罩/i.test(line)) {
        errors.push(`[DEEP-CLAIM] docs/${rel}:${lineNo} makes an overbroad holdout re-render claim (emphasize per-sample depth instead)`)
      }
    }
  })

  if (rel.endsWith('.md') && rel !== 'index.md') {
    const parsed = matter(raw)
    if (parsed.data?.faq === true || rel.endsWith('/guide/faq.md')) {
      faqPages.push(rel)
    }
  }
}

if (fs.existsSync(trackingJsonPath)) {
  try {
    const trackingData = JSON.parse(fs.readFileSync(trackingJsonPath, 'utf8'))
    const features = Array.isArray(trackingData?.features) ? trackingData.features : []
    const validStatuses = new Set(['in_progress', 'released', 'planned'])
    const seenIds = new Set()
    for (const f of features) {
      if (!f?.id || seenIds.has(f.id)) {
        errors.push(`[TRACKING] Duplicate or missing feature id in docs/feature-tracking.data.json: ${f?.id}`)
      } else {
        seenIds.add(f.id)
      }
      if (!validStatuses.has(f?.status)) {
        errors.push(`[TRACKING] Feature "${f?.id}" has invalid status: ${f?.status}`)
      }
      if (f?.thumb) {
        const thumbPath = path.join(docsRoot, 'public', f.thumb.replace(/^\/+/, ''))
        if (!fs.existsSync(thumbPath)) {
          errors.push(`[TRACKING] Feature "${f?.id}" missing thumbnail asset: ${f.thumb}`)
        }
      }
      for (const loc of ['en', 'zh', 'fr']) {
        const i18n = f?.i18n?.[loc]
        if (!i18n?.titleHtml || !i18n?.badge || !i18n?.descHtml) {
          errors.push(`[TRACKING] Feature "${f?.id}" missing required ${loc} copy (titleHtml/badge/descHtml)`)
        }
        if (f?.status === 'in_progress' && !i18n?.progressLabel) {
          errors.push(`[TRACKING] In-progress feature "${f?.id}" missing ${loc}.progressLabel`)
        }
      }
    }
  } catch (err) {
    errors.push(`[TRACKING] Failed to parse docs/feature-tracking.data.json: ${err.message}`)
  }
}

// ---------------------------------------------------------------------------
// Gate B: Built HTML SEO, JSON-LD (FAQPage / canonical / og:image / hreflang)
// ---------------------------------------------------------------------------
if (!fs.existsSync(distRoot)) {
  errors.push('[DIST] docs/.vitepress/dist is missing. Run `npm run docs:build` first.')
} else {
  const sitemapPath = path.join(distRoot, 'sitemap.xml')
  const sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : ''
  if (!sitemap) {
    errors.push('[SITEMAP] docs/.vitepress/dist/sitemap.xml is missing or empty.')
  }

  for (const rel of faqPages) {
    const htmlRel = rel.endsWith('/index.md')
      ? rel.replace(/\/index\.md$/, '/index.html')
      : rel.replace(/\.md$/, '.html')
    const htmlPath = path.join(distRoot, htmlRel)

    if (!fs.existsSync(htmlPath)) {
      errors.push(`[SEO] Missing built HTML for ${rel}: expected ${htmlRel}`)
      continue
    }

    const html = fs.readFileSync(htmlPath, 'utf8')
    const canon = (html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/i) || [])[1]
    const ogImage = (html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i) || [])[1]
    const hreflangs = (html.match(/<link[^>]*rel="alternate"[^>]*hreflang=/gi) || []).length

    if (!canon || !canon.startsWith('https://cgweave.com/')) {
      errors.push(`[SEO] ${htmlRel} missing valid canonical URL`)
    } else if (sitemap && !sitemap.includes(`<loc>${canon}</loc>`)) {
      errors.push(`[SEO] ${htmlRel} canonical (${canon}) missing from sitemap.xml`)
    }

    if (!ogImage || !ogImage.startsWith('https://cgweave.com/')) {
      errors.push(`[SEO] ${htmlRel} missing valid absolute og:image`)
    }

    if (/^(en|zh|fr)\//.test(rel) && hreflangs !== 4) {
      errors.push(`[SEO] ${htmlRel} expected 4 hreflang alternates, got ${hreflangs}`)
    }

    const ldBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
      .map((m) => {
        try {
          return JSON.parse(m[1])
        } catch (err) {
          errors.push(`[JSON-LD] ${htmlRel} contains invalid JSON-LD: ${err.message}`)
          return null
        }
      })
      .filter(Boolean)

    const faqBlock = ldBlocks.find((b) => b['@type'] === 'FAQPage')
    if (!faqBlock || !Array.isArray(faqBlock.mainEntity) || faqBlock.mainEntity.length === 0) {
      errors.push(`[FAQPage] ${htmlRel} declares FAQ but built FAQPage JSON-LD is missing or has 0 questions`)
    }
  }

  // -------------------------------------------------------------------------
  // Gate D: _redirects & llms*.txt route integrity against built dist/
  // -------------------------------------------------------------------------
  const builtRoutes = new Set()
  const walkDistHtml = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walkDistHtml(full)
      else if (entry.name.endsWith('.html')) {
        const rel = path.relative(distRoot, full).replace(/\\/g, '/')
        if (rel === '404.html') continue
        if (rel === 'index.html') builtRoutes.add('/')
        else if (rel.endsWith('/index.html')) builtRoutes.add('/' + rel.slice(0, -10))
        else builtRoutes.add('/' + rel.slice(0, -5))
      }
    }
  }
  walkDistHtml(distRoot)

  const redirectsPath = path.join(docsRoot, 'public/_redirects')
  if (fs.existsSync(redirectsPath)) {
    const redirectSources = new Set()
    const redirectLines = fs.readFileSync(redirectsPath, 'utf8').split(/\r?\n/)
    redirectLines.forEach((rawLine, idx) => {
      const line = rawLine.trim()
      if (!line || line.startsWith('#')) return
      const parts = line.split(/\s+/)
      if (parts.length < 3) {
        errors.push(`[REDIRECTS] docs/public/_redirects:${idx + 1} malformed rule: ${line}`)
        return
      }
      const [src, dst] = parts
      redirectSources.add(src)
      if (dst.startsWith('/') && !builtRoutes.has(dst)) {
        errors.push(`[REDIRECTS] docs/public/_redirects:${idx + 1} target "${dst}" does not match any built route in dist/`)
      }
    })
    for (const src of redirectSources) {
      if (src === '/' || src.includes('*') || /\.[a-z0-9]+$/i.test(src)) continue
      const peer = src.endsWith('/') ? src.slice(0, -1) : `${src}/`
      if (!redirectSources.has(peer)) {
        errors.push(`[REDIRECTS] docs/public/_redirects missing slash-variant pair for "${src}" (expected "${peer}")`)
      }
    }
  }

  const enDir = path.join(docsRoot, 'en')
  const topLevelEnHubs = fs
    .readdirSync(enDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(enDir, e.name, 'index.md')))
    .map((e) => `/en/${e.name}/`)

  for (const llmName of ['llms.txt', 'llms-full.txt']) {
    const llmPath = path.join(docsRoot, 'public', llmName)
    if (!fs.existsSync(llmPath)) continue
    const llmText = fs.readFileSync(llmPath, 'utf8')
    for (const m of llmText.matchAll(/https:\/\/cgweave\.com(\/[^\s)\]]*)/g)) {
      const route = m[1]
      if (route === '/sitemap.xml' || route === '/llms.txt' || route === '/llms-full.txt') continue
      if (!builtRoutes.has(route)) {
        errors.push(`[LLMS] docs/public/${llmName} links to non-existent route "${route}"`)
      }
    }
    for (const hub of topLevelEnHubs) {
      if (!llmText.includes(`https://cgweave.com${hub}`)) {
        errors.push(`[LLMS] docs/public/${llmName} is missing top-level hub "https://cgweave.com${hub}"`)
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Gate C: git-lastmod.json blob SHA parity with HEAD docs/**/*.md
// ---------------------------------------------------------------------------
if (!fs.existsSync(lastmodFile)) {
  errors.push('[LASTMOD] docs/.vitepress/git-lastmod.json is missing. Run `npm run update:lastmod`.')
} else {
  const lastmodMap = JSON.parse(fs.readFileSync(lastmodFile, 'utf8'))
  const treeOut = execFileSync('git', ['ls-tree', '-r', 'HEAD', '--', 'docs'], {
    cwd: repoRoot,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  })

  const headMdBlobs = {}
  for (const line of treeOut.split(/\r?\n/)) {
    const match = line.match(/^\d+\s+blob\s+([0-9a-f]+)\tdocs\/(.+\.md)$/)
    if (!match) continue
    const [, blob, rel] = match
    if (rel.startsWith('.vitepress/') || rel.startsWith('public/')) continue
    headMdBlobs[rel] = blob
  }

  let staleCount = 0
  for (const [rel, blob] of Object.entries(headMdBlobs)) {
    const entry = lastmodMap[rel]
    if (!entry || entry.blob !== blob || !entry.lastmod) {
      staleCount += 1
      if (staleCount <= 10) {
        errors.push(`[LASTMOD] docs/${rel} blob mismatch in git-lastmod.json (run \`npm run update:lastmod\`)`)
      }
    }
  }
  if (staleCount > 10) {
    errors.push(`[LASTMOD] ... and ${staleCount - 10} more stale entries in git-lastmod.json`)
  }
}

if (errors.length > 0) {
  console.error(`SITE POLICY AUDIT FAILED (${errors.length} issue(s)):`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}

console.log(
  `ALL SITE POLICY CHECKS PASSED. Checked ${contentFiles.length} content file(s), ${faqPages.length} FAQ page(s), and git-lastmod.json parity.`
)
