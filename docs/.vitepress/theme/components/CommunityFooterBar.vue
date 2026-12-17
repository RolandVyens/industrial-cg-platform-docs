<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vitepress'
import { useSidebar } from 'vitepress/theme'

type LocaleCode = 'en' | 'zh' | 'fr'

const route = useRoute()
const { hasSidebar } = useSidebar()
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const locale = computed<LocaleCode>(() => {
  const p = route.path
  if (p.startsWith('/zh/') || p === '/zh') return 'zh'
  if (p.startsWith('/fr/') || p === '/fr') return 'fr'
  return 'en'
})

const COPY = {
  en: {
    heading: 'Community & Channels',
    bilibili: 'Bilibili',
    wechatLabel: 'WeChat: unleaff',
    wechatTitle: 'Click to copy WeChat ID (unleaff)',
    copied: 'Copied: unleaff',
  },
  zh: {
    heading: '社区与官方频道',
    bilibili: 'B站 · 蘑菇波比2',
    wechatLabel: '微信：unleaff',
    wechatTitle: '点击复制微信号 unleaff',
    copied: '已复制：unleaff',
  },
  fr: {
    heading: 'Communauté & Chaînes',
    bilibili: 'Bilibili',
    wechatLabel: 'WeChat : unleaff',
    wechatTitle: 'Cliquer pour copier l’ID WeChat (unleaff)',
    copied: 'Copié : unleaff',
  },
} as const

const t = computed(() => COPY[locale.value])

async function copyWechat() {
  const id = 'unleaff'
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(id)
    } else {
      const el = document.createElement('textarea')
      el.value = id
      el.setAttribute('readonly', '')
      el.style.position = 'fixed'
      el.style.opacity = '0'
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <aside
    class="icp-community-bar"
    :class="{ 'has-sidebar': hasSidebar }"
    aria-label="Community and official links"
  >
    <div class="icp-community-inner">
      <span class="icp-community-label">{{ t.heading }}</span>
      <nav class="icp-community-links" aria-label="Official channels">
        <a
          class="icp-community-link"
          href="https://github.com/RolandVyens/industrial-cg-platform"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
        <a
          class="icp-community-link"
          href="https://discord.com/invite/qGyYXUNTnm"
          target="_blank"
          rel="noopener noreferrer"
        >
          Discord
        </a>
        <a
          class="icp-community-link"
          href="https://www.youtube.com/@cgweave"
          target="_blank"
          rel="noopener noreferrer"
        >
          YouTube
        </a>
        <a
          class="icp-community-link"
          href="https://space.bilibili.com/188888992"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t.bilibili }}
        </a>
        <a
          class="icp-community-link"
          href="https://www.linkedin.com/in/yankai-qi-50b624454/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
        <button
          type="button"
          class="icp-community-link icp-community-wechat"
          :class="{ 'is-copied': copied }"
          :title="t.wechatTitle"
          @click="copyWechat"
        >
          {{ copied ? t.copied : t.wechatLabel }}
        </button>
      </nav>
    </div>
  </aside>
</template>

<style scoped>
.icp-community-bar {
  width: 100%;
  padding: 1.15rem 1.5rem 1.65rem;
  background: transparent;
  border: none;
}

@media (min-width: 960px) {
  .icp-community-bar.has-sidebar {
    padding-left: calc(var(--vp-sidebar-width) + 1.5rem);
  }
}

.icp-community-inner {
  max-width: 1152px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.55rem 0.9rem;
}

.icp-community-label {
  font-size: 0.8rem;
  font-weight: 500;
  color: #8f98aa;
  letter-spacing: 0.01em;
}

.icp-community-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.35rem 0.45rem;
}

.icp-community-link {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.7rem;
  border-radius: 8px;
  border: none;
  background: rgba(255, 255, 255, 0.028);
  color: #c8ceda;
  font-size: 0.82rem;
  font-weight: 500;
  line-height: 1.4;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.icp-community-link:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #f4f6fb;
  transform: translateY(-1px);
}

.icp-community-wechat {
  font-family: inherit;
  color: #b39ddb;
}

.icp-community-wechat:hover {
  color: #f4f6fb;
}

.icp-community-wechat.is-copied {
  background: rgba(0, 229, 255, 0.12);
  color: #00e5ff;
}
</style>
