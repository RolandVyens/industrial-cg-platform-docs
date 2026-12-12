<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data as tutorials } from '../../../tutorials.data.js'

type LocaleCode = 'en' | 'zh' | 'fr'

const props = withDefaults(
  defineProps<{
    locale?: LocaleCode
  }>(),
  {
    locale: 'en',
  }
)

const UI_COPY: Record<
  LocaleCode,
  {
    pageTitle: string
    pageSubtitle: string
    jumpVideos: string
    jumpGuides: string
    openYoutube: string
    openBilibili: string
    videoHeading: string
    videoSubtitle: string
    watchYoutube: string
    watchBilibili: string
    guideHeading: string
    guideSubtitle: string
    readCta: string
    guideEmptyTitle: string
    guideEmptyDesc: string
  }
> = {
  en: {
    pageTitle: 'Tutorials',
    pageSubtitle:
      'Official @CGWeave YouTube & Bilibili video walkthroughs and original written VFX tutorials for Industrial CG Platform.',
    jumpVideos: 'Video Tutorials',
    jumpGuides: 'Written Tutorials',
    openYoutube: 'YouTube @CGWeave',
    openBilibili: 'Bilibili Channel',
    videoHeading: 'Video Tutorials',
    videoSubtitle:
      'Click any episode to watch on YouTube or Bilibili.',
    watchYoutube: 'YouTube',
    watchBilibili: 'Bilibili',
    guideHeading: 'Written Tutorials',
    guideSubtitle:
      'Dedicated step-by-step written tutorials authored specifically for VFX artists and TDs.',
    readCta: 'Read Tutorial',
    guideEmptyTitle: 'Original Written Tutorials Coming Soon',
    guideEmptyDesc:
      'We are authoring a dedicated series of standalone written VFX tutorials from scratch. Stay tuned—new guides will appear here as they publish.',
  },
  zh: {
    pageTitle: '教程中心',
    pageSubtitle:
      '通过 YouTube（@CGWeave）与 B 站频道分集视频教程及原创图文教程，系统掌握 Industrial CG Platform 及影视管线工作流。',
    jumpVideos: '视频教程',
    jumpGuides: '图文教程',
    openYoutube: 'YouTube @CGWeave',
    openBilibili: '前往 B 站频道',
    videoHeading: '视频教程',
    videoSubtitle:
      '支持 B 站与 YouTube 双平台直达（中文页点击封面优先打开对应 B 站视频）。',
    watchYoutube: 'YouTube',
    watchBilibili: 'B 站观看',
    guideHeading: '图文教程',
    guideSubtitle:
      '专为影视艺术家与管线 TD 另行撰写的独立实战图文教程。',
    readCta: '阅读图文教程',
    guideEmptyTitle: '原创图文教程筹备中',
    guideEmptyDesc:
      '我们正在从零撰写独立系列的实战图文教程（不重复堆砌功能手册），发布后将陆续收录在此处。',
  },
  fr: {
    pageTitle: 'Tutoriels',
    pageSubtitle:
      'Épisodes vidéo officiels YouTube (@CGWeave) & Bilibili et tutoriels écrits originaux pour Industrial CG Platform.',
    jumpVideos: 'Tutoriels vidéo',
    jumpGuides: 'Tutoriels écrits',
    openYoutube: 'YouTube @CGWeave',
    openBilibili: 'Chaîne Bilibili',
    videoHeading: 'Tutoriels vidéo',
    videoSubtitle:
      'Cliquez sur n\'importe quelle carte pour ouvrir l\'épisode sur YouTube ou Bilibili.',
    watchYoutube: 'YouTube',
    watchBilibili: 'Bilibili',
    guideHeading: 'Tutoriels écrits',
    guideSubtitle:
      'Tutoriels écrits originaux conçus pas à pas pour les artistes VFX et TD.',
    readCta: 'Lire le tutoriel',
    guideEmptyTitle: 'Tutoriels écrits originaux bientôt disponibles',
    guideEmptyDesc:
      'Nous rédigeons actuellement une série dédiée de tutoriels écrits originaux. Ils apparaîtront ici au fil de leur publication.',
  },
}

const copy = computed(() => UI_COPY[props.locale] || UI_COPY.en)
const content = computed(() => tutorials.locales[props.locale] || tutorials.locales.en)
</script>

<template>
  <div class="tut-page">
    <header class="tut-header">
      <div class="tut-header-text">
        <h1 class="tut-title">{{ copy.pageTitle }}</h1>
        <p class="tut-subtitle">{{ copy.pageSubtitle }}</p>
      </div>
      <div class="tut-quickbar">
        <div class="tut-anchors">
          <a href="#video-tutorials" class="tut-anchor-btn">{{ copy.jumpVideos }}</a>
          <a href="#written-tutorials" class="tut-anchor-btn">{{ copy.jumpGuides }}</a>
        </div>
        <div class="tut-channels">
          <a
            :href="tutorials.bilibili.url"
            target="_blank"
            rel="noopener noreferrer"
            class="tut-bili-btn"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
              <path d="M17.8 4.4 19.2 3a.8.8 0 0 1 1.1 1.1L18.9 5.5H20a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 18V8A2.5 2.5 0 0 1 4 5.5h1.1L3.7 4.1A.8.8 0 0 1 4.8 3l1.4 1.4h11.6ZM4 7.5a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h16a.5.5 0 0 0 .5-.5V8a.5.5 0 0 0-.5-.5H4Zm4.2 3.2a1.1 1.1 0 0 1 1.1 1.1v2.4a1.1 1.1 0 1 1-2.2 0v-2.4a1.1 1.1 0 0 1 1.1-1.1Zm7.6 0a1.1 1.1 0 0 1 1.1 1.1v2.4a1.1 1.1 0 1 1-2.2 0v-2.4a1.1 1.1 0 0 1 1.1-1.1Z" />
            </svg>
            <span>{{ copy.openBilibili }}</span>
          </a>
          <a
            :href="tutorials.channel.url"
            target="_blank"
            rel="noopener noreferrer"
            class="tut-channel-btn"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
            </svg>
            <span>{{ copy.openYoutube }}</span>
          </a>
        </div>
      </div>
    </header>

    <section id="video-tutorials" class="tut-section">
      <div class="tut-section-head">
        <h2 class="tut-section-title">{{ copy.videoHeading }}</h2>
        <p class="tut-section-sub">{{ copy.videoSubtitle }}</p>
      </div>
      <div class="tut-grid">
        <article
          v-for="video in content.videos"
          :key="video.id"
          class="tut-card tut-card--video"
        >
          <a
            :href="video.href"
            target="_blank"
            rel="noopener noreferrer"
            class="tut-thumb-link"
          >
            <div class="tut-thumb-wrap">
              <img
                :src="video.isLocalThumb ? withBase(video.thumb) : video.thumb"
                :alt="video.title"
                loading="lazy"
                class="tut-thumb"
              />
              <span class="tut-play-pill" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M8 5.14v14l11-7-11-7Z" />
                </svg>
              </span>
            </div>
          </a>
          <div class="tut-card-body">
            <span class="tut-badge tut-badge--video">{{ video.badge }}</span>
            <h3 class="tut-card-title">
              <a
                :href="video.href"
                target="_blank"
                rel="noopener noreferrer"
                class="tut-title-link"
              >{{ video.title }}</a>
            </h3>
            <p class="tut-card-desc">{{ video.desc }}</p>
            <div class="tut-card-actions">
              <a
                v-if="video.bilibiliHref"
                :href="video.bilibiliHref"
                target="_blank"
                rel="noopener noreferrer"
                class="tut-card-cta tut-card-cta--bili"
              >
                {{ copy.watchBilibili }}
                <span class="tut-arrow">→</span>
              </a>
              <a
                v-if="video.youtubeHref"
                :href="video.youtubeHref"
                target="_blank"
                rel="noopener noreferrer"
                class="tut-card-cta"
              >
                {{ copy.watchYoutube }}
                <span class="tut-arrow">→</span>
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section id="written-tutorials" class="tut-section">
      <div class="tut-section-head">
        <h2 class="tut-section-title">{{ copy.guideHeading }}</h2>
        <p class="tut-section-sub">{{ copy.guideSubtitle }}</p>
      </div>
      <div v-if="content.guides.length > 0" class="tut-grid">
        <a
          v-for="guide in content.guides"
          :key="guide.id"
          :href="withBase(guide.href)"
          class="tut-card tut-card--guide"
        >
          <div class="tut-thumb-wrap">
            <img
              :src="withBase(guide.thumb)"
              :alt="guide.title"
              loading="lazy"
              class="tut-thumb"
            />
          </div>
          <div class="tut-card-body">
            <span class="tut-badge tut-badge--guide">{{ guide.badge }}</span>
            <h3 class="tut-card-title">{{ guide.title }}</h3>
            <p class="tut-card-desc">{{ guide.desc }}</p>
            <span class="tut-card-cta">
              {{ copy.readCta }}
              <span class="tut-arrow">→</span>
            </span>
          </div>
        </a>
      </div>
      <div v-else class="tut-empty">
        <h3 class="tut-empty-title">{{ copy.guideEmptyTitle }}</h3>
        <p class="tut-empty-desc">{{ copy.guideEmptyDesc }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.tut-page {
  max-width: 1180px;
  margin: 0 auto;
  padding: 2.5rem 1.5rem 5rem;
}

.tut-header {
  margin-bottom: 2.25rem;
}

.tut-title {
  margin: 0 0 0.5rem;
  font-family: 'Outfit', 'Inter', sans-serif;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.25;
  color: #f4f6fb;
}

.tut-subtitle {
  margin: 0 0 1.25rem;
  font-size: 0.98rem;
  line-height: 1.6;
  color: #c8ceda;
  max-width: 720px;
}

.tut-quickbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.tut-anchors,
.tut-channels {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.tut-anchor-btn,
.tut-channel-btn,
.tut-bili-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.48rem 0.95rem;
  border-radius: 8px;
  border: none;
  box-shadow: none;
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none !important;
  transition: background-color 0.2s ease, transform 0.2s ease, color 0.2s ease;
}

.tut-anchor-btn {
  background: rgba(255, 255, 255, 0.045);
  color: #f4f6fb;
}

.tut-anchor-btn:hover {
  background: rgba(124, 77, 255, 0.22);
  color: #ffffff;
  transform: translateY(-1px);
}

.tut-bili-btn {
  background: rgba(0, 229, 255, 0.14);
  color: #00e5ff !important;
}

.tut-bili-btn:hover {
  background: rgba(0, 229, 255, 0.24);
  color: #ffffff !important;
  transform: translateY(-1px);
}

.tut-channel-btn {
  background: #7c4dff;
  color: #ffffff !important;
}

.tut-channel-btn:hover {
  background: #651fff;
  color: #ffffff !important;
  transform: translateY(-1px);
}

.tut-section {
  margin-bottom: 2.75rem;
  scroll-margin-top: 5rem;
}

.tut-section-head {
  margin-bottom: 1.05rem;
}

.tut-section-title {
  margin: 0 0 0.3rem;
  font-family: 'Outfit', 'Inter', sans-serif;
  font-size: 1.3rem;
  font-weight: 700;
  color: #f4f6fb;
}

.tut-section-sub {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.55;
  color: #8f98aa;
}

/* YouTube-style compact 4-column card grid (~270px wide on desktop) */
.tut-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.tut-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 10px;
  border: none;
  box-shadow: none;
  background: rgba(255, 255, 255, 0.028);
  text-decoration: none !important;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.tut-card:hover {
  background: rgba(255, 255, 255, 0.045);
  transform: translateY(-2px);
}

.tut-thumb-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.35);
}

.tut-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border: none;
  margin: 0;
  transition: transform 0.28s ease;
}

.tut-card:hover .tut-thumb {
  transform: scale(1.03);
}

.tut-play-pill {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: none;
  background: rgba(18, 18, 24, 0.8);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.tut-card:hover .tut-play-pill {
  background: #7c4dff;
  transform: translate(-50%, -50%) scale(1.06);
}

.tut-card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 0.75rem 0.85rem 0.85rem;
}

.tut-badge {
  align-self: flex-start;
  padding: 0.14rem 0.45rem;
  margin-bottom: 0.45rem;
  border-radius: 5px;
  border: none;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.tut-badge--video {
  background: rgba(0, 229, 255, 0.12);
  color: #00e5ff;
}

.tut-badge--guide {
  background: rgba(124, 77, 255, 0.16);
  color: #b39ddb;
}

.tut-card-title {
  margin: 0 0 0.35rem;
  font-size: 0.9rem;
  font-weight: 650;
  line-height: 1.38;
  color: #f4f6fb;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tut-card-desc {
  margin: 0 0 0.65rem;
  font-size: 0.8rem;
  line-height: 1.5;
  color: #c8ceda;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tut-thumb-link {
  display: block;
  text-decoration: none !important;
}

.tut-title-link {
  color: inherit !important;
  text-decoration: none !important;
}

.tut-title-link:hover {
  color: #b39ddb !important;
}

.tut-card-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
}

.tut-card-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: #9e7aff !important;
  text-decoration: none !important;
}

.tut-card-cta--bili {
  color: #00e5ff !important;
}

.tut-arrow {
  transition: transform 0.2s ease;
}

.tut-card-cta:hover .tut-arrow,
.tut-card:hover .tut-arrow {
  transform: translateX(3px);
}

.tut-empty {
  padding: 1.75rem 1.5rem;
  border-radius: 10px;
  border: none;
  box-shadow: none;
  background: rgba(255, 255, 255, 0.028);
}

.tut-empty-title {
  margin: 0 0 0.35rem;
  font-size: 1rem;
  font-weight: 650;
  color: #f4f6fb;
}

.tut-empty-desc {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.6;
  color: #c8ceda;
}

@media (max-width: 1080px) {
  .tut-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .tut-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .tut-grid {
    grid-template-columns: 1fr;
  }
}
</style>
