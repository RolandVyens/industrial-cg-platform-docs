import fs from 'node:fs'
import path from 'node:path'

const DATA_PATH = path.resolve('docs', 'tutorials.data.json')
const LOCALES = ['en', 'zh', 'fr']
const RSS_TIMEOUT_MS = 5000

function resolveHref(href, locale) {
  return String(href || '').replace(/\{locale\}/g, locale)
}

function resolveYoutubeHref(item) {
  if (item.href) return item.href
  if (item.youtubeId) return `https://www.youtube.com/watch?v=${item.youtubeId}`
  return ''
}

function resolveBilibiliHref(item) {
  if (item.bilibiliUrl) return item.bilibiliUrl
  if (item.bilibiliId) return `https://www.bilibili.com/video/${item.bilibiliId}/`
  return ''
}

function resolveVideoThumb(item) {
  if (item.thumb) return item.thumb
  if (item.youtubeId) return `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`
  return '/features/platform.webp'
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim()
}

function summarizeDescription(desc, fallback) {
  const firstLine = String(desc || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && !/^https?:\/\//i.test(line))
  if (!firstLine) return fallback
  return firstLine.length > 140 ? `${firstLine.slice(0, 137)}...` : firstLine
}

async function fetchLiveYoutubeEntries(channelId) {
  if (!channelId || process.env.SKIP_YOUTUBE_RSS === '1') return []
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`
  try {
    const res = await fetch(rssUrl, {
      headers: { 'User-Agent': 'industrial-cg-platform-docs-builder/1.0' },
      signal: AbortSignal.timeout(RSS_TIMEOUT_MS),
    })
    if (!res.ok) return []
    const xml = await res.text()
    const entries = []
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g
    let match
    while ((match = entryRegex.exec(xml)) !== null) {
      const block = match[1]
      const vidMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/)
      const pubMatch = block.match(/<published>([^<]+)<\/published>/)
      const descMatch = block.match(/<media:description>([\s\S]*?)<\/media:description>/)
      if (!vidMatch || !titleMatch) continue
      const youtubeId = decodeXmlEntities(vidMatch[1])
      const title = decodeXmlEntities(titleMatch[1])
      const publishedAt = pubMatch ? decodeXmlEntities(pubMatch[1]).slice(0, 10) : ''
      const rawDesc = descMatch ? decodeXmlEntities(descMatch[1]) : ''
      entries.push({
        id: `yt-${youtubeId}`,
        youtubeId,
        bilibiliId: null,
        publishedAt,
        i18n: {
          en: {
            badge: 'YouTube Video',
            title,
            desc: summarizeDescription(rawDesc, 'Watch the latest tutorial on the @CGWeave YouTube channel.'),
          },
          zh: {
            badge: 'YouTube 最新',
            title,
            desc: summarizeDescription(rawDesc, '前往 @CGWeave 官方 YouTube 频道观看最新视频教程。'),
          },
          fr: {
            badge: 'Vidéo YouTube',
            title,
            desc: summarizeDescription(rawDesc, 'Regardez le dernier tutoriel sur la chaîne YouTube @CGWeave.'),
          },
        },
      })
    }
    return entries
  } catch {
    return []
  }
}

export default {
  watch: ['./tutorials.data.json'],
  async load() {
    const raw = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'))
    const channel = raw?.channel || {
      handle: '@CGWeave',
      channelId: 'UC4MmNJU0wA4mtlSRu6C_7PQ',
      url: 'https://www.youtube.com/@CGWeave',
      videosUrl: 'https://www.youtube.com/@CGWeave/videos',
      playlistsUrl: 'https://www.youtube.com/@CGWeave/playlists',
    }
    const bilibili = raw?.bilibili || {
      uid: '188888992',
      url: 'https://space.bilibili.com/188888992',
    }

    const excluded = new Set(Array.isArray(raw?.excludeYoutubeIds) ? raw.excludeYoutubeIds : [])
    const curatedVideos = Array.isArray(raw?.videos) ? [...raw.videos] : []
    const existingIds = new Set(curatedVideos.map((v) => v.youtubeId).filter(Boolean))

    const liveEntries = await fetchLiveYoutubeEntries(channel.channelId)
    let addedCount = 0
    for (const entry of liveEntries) {
      if (excluded.has(entry.youtubeId) || existingIds.has(entry.youtubeId)) continue
      curatedVideos.push(entry)
      existingIds.add(entry.youtubeId)
      addedCount++
    }
    if (liveEntries.length > 0) {
      console.log(`Synced YouTube RSS (${liveEntries.length} fetched, ${addedCount} new tutorial(s) merged).`)
    }

    const rawVideos = curatedVideos.sort((a, b) => {
      const dateCmp = String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''))
      if (dateCmp !== 0) return dateCmp
      return String(b.id || '').localeCompare(String(a.id || ''))
    })
    const rawGuides = Array.isArray(raw?.guides) ? raw.guides : []

    const locales = {}
    for (const locale of LOCALES) {
      locales[locale] = {
        videos: rawVideos.map((item) => {
          const loc = item.i18n?.[locale] || item.i18n?.en || {}
          const youtubeHref = resolveYoutubeHref(item)
          const bilibiliHref = resolveBilibiliHref(item)
          const primaryHref = locale === 'zh' && bilibiliHref ? bilibiliHref : youtubeHref || bilibiliHref
          return {
            id: item.id,
            youtubeId: item.youtubeId || null,
            bilibiliId: item.bilibiliId || null,
            publishedAt: item.publishedAt || '',
            href: primaryHref,
            youtubeHref,
            bilibiliHref,
            thumb: resolveVideoThumb(item),
            isLocalThumb: resolveVideoThumb(item).startsWith('/'),
            badge: loc.badge || '',
            title: loc.title || '',
            desc: loc.desc || '',
          }
        }),
        guides: rawGuides.map((item) => {
          const loc = item.i18n?.[locale] || item.i18n?.en || {}
          return {
            id: item.id,
            href: resolveHref(item.href, locale),
            thumb: item.thumb || '/features/platform.webp',
            badge: loc.badge || '',
            title: loc.title || '',
            desc: loc.desc || '',
          }
        }),
      }
    }

    return {
      channel,
      bilibili,
      counts: {
        videos: rawVideos.length,
        guides: rawGuides.length,
      },
      locales,
    }
  },
}
