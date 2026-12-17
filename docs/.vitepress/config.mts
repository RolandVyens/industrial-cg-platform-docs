import { defineConfig } from 'vitepress'
import {
  BASE_URL,
  buildSeoHead,
  normalizePageSeoData,
  resolveFallbackTimestamp,
  SITE_ORIGIN,
  toCanonicalUrl,
  toCleanPath,
  transformSitemapItems,
} from './seo'

// Shared nav/sidebar helpers mapped to the new /industrial-cg-platform/ nested structure
const enFeatures = [
  { text: 'Deep EXR', link: '/en/industrial-cg-platform/features/deep-exr' },
  { text: 'Atmosphere Light Fog', link: '/en/industrial-cg-platform/features/atmosphere-volume' },
  { text: 'EXR Overscan', link: '/en/industrial-cg-platform/features/exr-overscan' },
  { text: 'Light Motion Blur Fix', link: '/en/industrial-cg-platform/features/light-motion-blur' },
  { text: 'Shadow Color', link: '/en/industrial-cg-platform/features/shadow-color' },
  { text: 'Lightgroup Lobe Passes', link: '/en/industrial-cg-platform/features/lightgroup-lobe-passes' },
  { text: 'ViewLayer Manager', link: '/en/industrial-cg-platform/features/viewlayer-manager' },
  { text: 'MCP Server (icp-blender-mcp)', link: '/en/industrial-cg-platform/features/mcp-server' },
]

const zhFeatures = [
  { text: 'Deep EXR', link: '/zh/industrial-cg-platform/features/deep-exr' },
  { text: '实时大气灯光雾', link: '/zh/industrial-cg-platform/features/atmosphere-volume' },
  { text: 'EXR Overscan', link: '/zh/industrial-cg-platform/features/exr-overscan' },
  { text: '灯光运动模糊 Fix', link: '/zh/industrial-cg-platform/features/light-motion-blur' },
  { text: '阴影颜色', link: '/zh/industrial-cg-platform/features/shadow-color' },
  { text: '材质通道灯光 AOV', link: '/zh/industrial-cg-platform/features/lightgroup-lobe-passes' },
  { text: 'ViewLayer 管理器', link: '/zh/industrial-cg-platform/features/viewlayer-manager' },
  { text: '专属 MCP 服务', link: '/zh/industrial-cg-platform/features/mcp-server' },
]

const frFeatures = [
  { text: 'Deep EXR', link: '/fr/industrial-cg-platform/features/deep-exr' },
  { text: 'Brouillard lumineux atmosphérique', link: '/fr/industrial-cg-platform/features/atmosphere-volume' },
  { text: 'Overscan EXR', link: '/fr/industrial-cg-platform/features/exr-overscan' },
  { text: 'Correctif Light Motion Blur', link: '/fr/industrial-cg-platform/features/light-motion-blur' },
  { text: 'Couleur d\'ombre', link: '/fr/industrial-cg-platform/features/shadow-color' },
  { text: 'Passes par lobe de lightgroup', link: '/fr/industrial-cg-platform/features/lightgroup-lobe-passes' },
  { text: 'Gestionnaire de ViewLayer', link: '/fr/industrial-cg-platform/features/viewlayer-manager' },
  { text: 'Serveur MCP', link: '/fr/industrial-cg-platform/features/mcp-server' },
]

const enApi = [
  { text: 'Overview', link: '/en/industrial-cg-platform/api/' },
  { text: 'Cycles Kernel Extensions', link: '/en/industrial-cg-platform/api/cycles-kernel' },
  { text: 'RNA Properties', link: '/en/industrial-cg-platform/api/rna-properties' },
  { text: 'Python Operators', link: '/en/industrial-cg-platform/api/python-operators' },
  { text: 'bQt Usage Guide', link: '/en/industrial-cg-platform/api/bqt-usage' },
  { text: 'Pass & AOV System', link: '/en/industrial-cg-platform/api/pass-system' },
]

const zhApi = [
  { text: '概述', link: '/zh/industrial-cg-platform/api/' },
  { text: 'Cycles 内核扩展', link: '/zh/industrial-cg-platform/api/cycles-kernel' },
  { text: 'RNA 属性', link: '/zh/industrial-cg-platform/api/rna-properties' },
  { text: 'Python 操作器', link: '/zh/industrial-cg-platform/api/python-operators' },
  { text: 'bQt 使用指南', link: '/zh/industrial-cg-platform/api/bqt-usage' },
  { text: 'Pass 与 AOV 系统', link: '/zh/industrial-cg-platform/api/pass-system' },
]

const frApi = [
  { text: 'Aperçu', link: '/fr/industrial-cg-platform/api/' },
  { text: 'Extensions du noyau Cycles', link: '/fr/industrial-cg-platform/api/cycles-kernel' },
  { text: 'Propriétés RNA', link: '/fr/industrial-cg-platform/api/rna-properties' },
  { text: 'Opérateurs Python', link: '/fr/industrial-cg-platform/api/python-operators' },
  { text: "Guide d'utilisation bQt", link: '/fr/industrial-cg-platform/api/bqt-usage' },
  { text: 'Système de passes et AOV', link: '/fr/industrial-cg-platform/api/pass-system' },
]

export default defineConfig({
  base: '/',
  title: 'Industrial CG Platform',
  description: 'Blender VFX Fork by CGWeave',
  appearance: 'force-dark',
  sitemap: {
    hostname: SITE_ORIGIN,
    transformItems: transformSitemapItems,
  },
  transformPageData(pageData) {
    normalizePageSeoData(pageData)
    const cleanPath = toCleanPath(pageData.relativePath)

    const fallbackTs = resolveFallbackTimestamp(pageData.relativePath)
    if (fallbackTs !== undefined) {
      pageData.lastUpdated = fallbackTs
    }

    let basePath = cleanPath
    if (cleanPath.startsWith('zh/')) basePath = cleanPath.substring(3)
    else if (cleanPath.startsWith('fr/')) basePath = cleanPath.substring(3)
    else if (cleanPath.startsWith('en/')) basePath = cleanPath.substring(3)

    pageData.frontmatter.head ??= []
    const canonicalHref = toCanonicalUrl(pageData.relativePath)
    // The shared blog is English-only and has no locale-prefixed copies.
    if (cleanPath.startsWith('blog/')) {
      pageData.frontmatter.head.push(
        ['link', { rel: 'canonical', href: canonicalHref }],
        ['link', { rel: 'alternate', hreflang: 'en', href: canonicalHref }],
        ['link', { rel: 'alternate', hreflang: 'x-default', href: canonicalHref }]
      )
      return
    }
    pageData.frontmatter.head.push(
      ['link', { rel: 'canonical', href: canonicalHref }],
      ['link', { rel: 'alternate', hreflang: 'en', href: `${BASE_URL}en/${basePath}` }],
      ['link', { rel: 'alternate', hreflang: 'zh-Hans', href: `${BASE_URL}zh/${basePath}` }],
      ['link', { rel: 'alternate', hreflang: 'fr', href: `${BASE_URL}fr/${basePath}` }],
      ['link', { rel: 'alternate', hreflang: 'x-default', href: `${BASE_URL}en/${basePath}` }]
    )
  },

  transformHead(context) {
    return buildSeoHead(context)
  },

  head: [
    ['link', { rel: 'icon', href: '/logo.webp' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap' }],
    ['meta', { name: 'theme-color', content: '#7c4dff' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { 'http-equiv': 'Content-Security-Policy', content: "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com;" }],
    ['script', {}, "if (self !== top) { top.location = self.location; }"],
  ],

  locales: {
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      themeConfig: {
        nav: [
          {
            text: 'Industrial CG Platform',
            activeMatch: '(en|zh|fr)/(industrial-cg-platform|feature-tracking)',
            items: [
              {
                text: 'Platform',
                items: [
                  { text: 'Platform Home', link: '/en/industrial-cg-platform/' },
                  { text: 'Development Tracking', link: '/en/feature-tracking' }
                ]
              },
              {
                text: 'Documentation',
                items: [
                  { text: 'User Guide', link: '/en/industrial-cg-platform/guide/getting-started' },
                  { text: 'Features Reference', link: '/en/industrial-cg-platform/features/deep-exr' },
                  { text: 'API Reference', link: '/en/industrial-cg-platform/api/' },
                  { text: 'Release Notes', link: '/en/industrial-cg-platform/releases/' }
                ]
              }
            ]
          },
          {
            text: 'Plugins',
            activeMatch: '(en|zh|fr)/(industrial-pipeline-tools|industrial-aov-connector|industrial-light-aov-splitter|aio-ocio|auto-light-shuffle)',
            items: [
              {
                text: 'Overview',
                items: [
                  { text: 'Plugin Directory', link: '/en/industrial-pipeline-tools' }
                ]
              },
              {
                text: 'Plugins & Manuals',
                items: [
                  { text: 'Industrial AOV Connector', link: '/en/industrial-aov-connector/' },
                  { text: 'Industrial Light AOV Splitter', link: '/en/industrial-light-aov-splitter/' },
                  { text: 'AIO-OCIO', link: '/en/aio-ocio/' },
                  { text: 'Auto Light Shuffle', link: '/en/auto-light-shuffle/' }
                ]
              }
            ]
          },
          {
            text: 'Pipeline Cases',
            activeMatch: '(en|zh|fr)/(blender-to-nuke-workflow|blender-vfx-pipeline|vs-stock-blender)',
            items: [
              { text: 'Blender to Nuke Workflow', link: '/en/blender-to-nuke-workflow/' },
              { text: 'Blender VFX Pipeline', link: '/en/blender-vfx-pipeline/' },
              { text: 'vs Stock Blender', link: '/en/vs-stock-blender/' }
            ]
          },
          { text: 'Tutorials', link: '/en/tutorials/', activeMatch: '/en/tutorials/' },
          { text: 'Blog', link: '/blog/' },
          { text: 'Donate', link: '/en/donate' },
          { text: 'About', link: '/en/industrial-cg-platform/about/' }
        ],
        sidebar: {
          '/en/industrial-cg-platform/': [
            {
              text: 'Getting Started',
              collapsed: false,
              items: [
                { text: 'About the Project', link: '/en/industrial-cg-platform/about/' },
                { text: 'Getting Started', link: '/en/industrial-cg-platform/guide/getting-started' },
                { text: 'Installation', link: '/en/industrial-cg-platform/guide/installation' },
                { text: 'Building from Source', link: '/en/industrial-cg-platform/guide/building-from-source' },
                { text: 'FAQ & Troubleshooting', link: '/en/industrial-cg-platform/guide/faq' }
              ]
            },
            {
              text: 'Features Reference',
              collapsed: false,
              items: enFeatures
            },
            {
              text: 'API Reference',
              collapsed: true,
              items: enApi
            },
            {
              text: 'Releases',
              collapsed: true,
              items: [
                { text: 'Release Index', link: '/en/industrial-cg-platform/releases/' }
              ]
            }
          ],
          '/en/industrial-aov-connector/': [
            {
              text: 'Industrial AOV Connector',
              items: [
                { text: 'Overview', link: '/en/industrial-aov-connector/' }
              ]
            },
            {
              text: 'User Manual',
              collapsed: false,
              items: [
                { text: 'Introduction & Read Order', link: '/en/industrial-aov-connector/manual/' },
                { text: 'Basic Mode', link: '/en/industrial-aov-connector/manual/basic-mode' },
                { text: 'Preferences', link: '/en/industrial-aov-connector/manual/preference' },
                { text: 'Advanced Mode', link: '/en/industrial-aov-connector/manual/advanced-mode' },
                { text: 'Fake Deep', link: '/en/industrial-aov-connector/manual/fakedeep' }
              ]
            }
          ],
          '/en/industrial-light-aov-splitter/': [
            {
              text: 'Industrial Light AOV Splitter',
              items: [
                { text: 'Overview', link: '/en/industrial-light-aov-splitter/' }
              ]
            },
            {
              text: 'User Manual',
              collapsed: false,
              items: [
                { text: 'Introduction & Read Order', link: '/en/industrial-light-aov-splitter/manual/' },
                { text: 'Usage & Guidelines', link: '/en/industrial-light-aov-splitter/manual/usage' },
                { text: 'Nuke Auto-Shuffle Setup', link: '/en/industrial-light-aov-splitter/manual/nuke-setup' }
              ]
            }
          ],
          '/en/aio-ocio/': [
            {
              text: 'AIO-OCIO',
              items: [
                { text: 'Overview', link: '/en/aio-ocio/' }
              ]
            },
            {
              text: 'User Manual',
              collapsed: false,
              items: [
                { text: 'Introduction & Compatibility', link: '/en/aio-ocio/manual/' },
                { text: 'General Software Setup', link: '/en/aio-ocio/manual/general-softwares' },
                { text: 'Blender Color Management', link: '/en/aio-ocio/manual/blender-setup' }
              ]
            }
          ],
          '/en/auto-light-shuffle/': [
            {
              text: 'Auto Light Shuffle',
              items: [
                { text: 'Overview & Setup', link: '/en/auto-light-shuffle/' }
              ]
            }
          ],
          '/en/blender-to-nuke-workflow/': [
            {
              text: 'Pipeline Cases',
              items: [
                { text: 'Blender to Nuke Workflow', link: '/en/blender-to-nuke-workflow/' },
                { text: 'Blender VFX Pipeline', link: '/en/blender-vfx-pipeline/' },
                { text: 'vs Stock Blender', link: '/en/vs-stock-blender/' }
              ]
            },
            {
              text: 'Related Manuals',
              items: [
                { text: 'Deep EXR Output', link: '/en/industrial-cg-platform/features/deep-exr' },
                { text: 'EXR Overscan', link: '/en/industrial-cg-platform/features/exr-overscan' },
                { text: 'Lightgroup Lobe Passes', link: '/en/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: 'ViewLayer Manager', link: '/en/industrial-cg-platform/features/viewlayer-manager' },
                { text: 'Industrial AOV Connector', link: '/en/industrial-aov-connector/' },
                { text: 'Auto Light Shuffle', link: '/en/auto-light-shuffle/' },
                { text: 'AIO-OCIO', link: '/en/aio-ocio/' }
              ]
            }
          ],
          '/en/blender-vfx-pipeline/': [
            {
              text: 'Pipeline Cases',
              items: [
                { text: 'Blender to Nuke Workflow', link: '/en/blender-to-nuke-workflow/' },
                { text: 'Blender VFX Pipeline', link: '/en/blender-vfx-pipeline/' },
                { text: 'vs Stock Blender', link: '/en/vs-stock-blender/' }
              ]
            },
            {
              text: 'Related Manuals',
              items: [
                { text: 'Getting Started', link: '/en/industrial-cg-platform/guide/getting-started' },
                { text: 'Installation', link: '/en/industrial-cg-platform/guide/installation' },
                { text: 'Development Tracking', link: '/en/feature-tracking' },
                { text: 'Deep EXR Output', link: '/en/industrial-cg-platform/features/deep-exr' },
                { text: 'EXR Overscan', link: '/en/industrial-cg-platform/features/exr-overscan' },
                { text: 'Lightgroup Lobe Passes', link: '/en/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: 'ViewLayer Manager', link: '/en/industrial-cg-platform/features/viewlayer-manager' },
                { text: 'Release Notes', link: '/en/industrial-cg-platform/releases/' }
              ]
            }
          ],
          '/en/vs-stock-blender/': [
            {
              text: 'Pipeline Cases',
              items: [
                { text: 'Blender to Nuke Workflow', link: '/en/blender-to-nuke-workflow/' },
                { text: 'Blender VFX Pipeline', link: '/en/blender-vfx-pipeline/' },
                { text: 'vs Stock Blender', link: '/en/vs-stock-blender/' }
              ]
            },
            {
              text: 'Related Manuals',
              items: [
                { text: 'Getting Started', link: '/en/industrial-cg-platform/guide/getting-started' },
                { text: 'Installation', link: '/en/industrial-cg-platform/guide/installation' },
                { text: 'Deep EXR Output', link: '/en/industrial-cg-platform/features/deep-exr' },
                { text: 'EXR Overscan', link: '/en/industrial-cg-platform/features/exr-overscan' },
                { text: 'Lightgroup Lobe Passes', link: '/en/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: 'Shadow Color', link: '/en/industrial-cg-platform/features/shadow-color' },
                { text: 'ViewLayer Manager', link: '/en/industrial-cg-platform/features/viewlayer-manager' },
                { text: 'bQt Usage Guide', link: '/en/industrial-cg-platform/api/bqt-usage' },
                { text: 'Cycles Kernel Extensions', link: '/en/industrial-cg-platform/api/cycles-kernel' },
                { text: 'Development Tracking', link: '/en/feature-tracking' },
                { text: 'Release Notes', link: '/en/industrial-cg-platform/releases/' }
              ]
            }
          ]
        },
      },
    },

    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      themeConfig: {
        nav: [
          {
            text: 'Industrial CG Platform',
            activeMatch: '(en|zh|fr)/(industrial-cg-platform|feature-tracking)',
            items: [
              {
                text: '核心平台',
                items: [
                  { text: '平台主页', link: '/zh/industrial-cg-platform/' },
                  { text: '开发追踪', link: '/zh/feature-tracking' }
                ]
              },
              {
                text: '技术文档',
                items: [
                  { text: '用户指南', link: '/zh/industrial-cg-platform/guide/getting-started' },
                  { text: '功能介绍', link: '/zh/industrial-cg-platform/features/deep-exr' },
                  { text: 'API 参考手册', link: '/zh/industrial-cg-platform/api/' },
                  { text: '版本发布记录', link: '/zh/industrial-cg-platform/releases/' }
                ]
              }
            ]
          },
          {
            text: '插件',
            activeMatch: '(en|zh|fr)/(industrial-pipeline-tools|industrial-aov-connector|industrial-light-aov-splitter|aio-ocio|auto-light-shuffle)',
            items: [
              {
                text: '插件生态',
                items: [
                  { text: '插件导览', link: '/zh/industrial-pipeline-tools' }
                ]
              },
              {
                text: '插件与文档',
                items: [
                  { text: 'Industrial AOV Connector', link: '/zh/industrial-aov-connector/' },
                  { text: 'Industrial Light AOV Splitter', link: '/zh/industrial-light-aov-splitter/' },
                  { text: 'AIO-OCIO', link: '/zh/aio-ocio/' },
                  { text: 'Auto Light Shuffle', link: '/zh/auto-light-shuffle/' }
                ]
              }
            ]
          },
          {
            text: '流程案例',
            activeMatch: '(en|zh|fr)/(blender-to-nuke-workflow|blender-vfx-pipeline|vs-stock-blender)',
            items: [
              { text: 'Blender 到 Nuke 工作流', link: '/zh/blender-to-nuke-workflow/' },
              { text: 'Blender VFX 管线', link: '/zh/blender-vfx-pipeline/' },
              { text: '对比原版 Blender', link: '/zh/vs-stock-blender/' }
            ]
          },
          { text: '教程', link: '/zh/tutorials/', activeMatch: '/zh/tutorials/' },
          { text: '博客', link: '/blog/' },
          { text: '赞助', link: '/zh/donate' },
          { text: '关于', link: '/zh/industrial-cg-platform/about/' }
        ],
        sidebar: {
          '/zh/industrial-cg-platform/': [
            {
              text: '快速入门',
              collapsed: false,
              items: [
                { text: '关于项目', link: '/zh/industrial-cg-platform/about/' },
                { text: '快速开始', link: '/zh/industrial-cg-platform/guide/getting-started' },
                { text: '安装指南', link: '/zh/industrial-cg-platform/guide/installation' },
                { text: '从源码构建', link: '/zh/industrial-cg-platform/guide/building-from-source' },
                { text: '常见问题与解答', link: '/zh/industrial-cg-platform/guide/faq' }
              ]
            },
            {
              text: '核心功能参考',
              collapsed: false,
              items: zhFeatures
            },
            {
              text: 'API 参考手册',
              collapsed: true,
              items: zhApi
            },
            {
              text: '版本发布记录',
              collapsed: true,
              items: [
                { text: '发布索引', link: '/zh/industrial-cg-platform/releases/' }
              ]
            }
          ],
          '/zh/industrial-aov-connector/': [
            {
              text: 'Industrial AOV Connector',
              items: [
                { text: '概述', link: '/zh/industrial-aov-connector/' }
              ]
            },
            {
              text: '用户手册',
              collapsed: false,
              items: [
                { text: '引言与推荐阅读顺序', link: '/zh/industrial-aov-connector/manual/' },
                { text: '基础模式', link: '/zh/industrial-aov-connector/manual/basic-mode' },
                { text: '偏好设置', link: '/zh/industrial-aov-connector/manual/preference' },
                { text: '高级模式', link: '/zh/industrial-aov-connector/manual/advanced-mode' },
                { text: 'Fake Deep', link: '/zh/industrial-aov-connector/manual/fakedeep' }
              ]
            }
          ],
          '/zh/industrial-light-aov-splitter/': [
            {
              text: 'Industrial Light AOV Splitter',
              items: [
                { text: '概述', link: '/zh/industrial-light-aov-splitter/' }
              ]
            },
            {
              text: '用户手册',
              collapsed: false,
              items: [
                { text: '引言与推荐阅读顺序', link: '/zh/industrial-light-aov-splitter/manual/' },
                { text: '使用说明与规范', link: '/zh/industrial-light-aov-splitter/manual/usage' },
                { text: 'Nuke 自动通道重组配置', link: '/zh/industrial-light-aov-splitter/manual/nuke-setup' }
              ]
            }
          ],
          '/zh/aio-ocio/': [
            {
              text: 'AIO-OCIO',
              items: [
                { text: '概述', link: '/zh/aio-ocio/' }
              ]
            },
            {
              text: '用户手册',
              collapsed: false,
              items: [
                { text: '引言与兼容性标准', link: '/zh/aio-ocio/manual/' },
                { text: '通用软件色彩管理配置', link: '/zh/aio-ocio/manual/general-softwares' },
                { text: 'Blender 色彩管理配置手册', link: '/zh/aio-ocio/manual/blender-setup' }
              ]
            }
          ],
          '/zh/auto-light-shuffle/': [
            {
              text: 'Auto Light Shuffle',
              items: [
                { text: '概述与安装配置', link: '/zh/auto-light-shuffle/' }
              ]
            }
          ],
          '/zh/blender-to-nuke-workflow/': [
            {
              text: '流程案例',
              items: [
                { text: 'Blender 到 Nuke 工作流', link: '/zh/blender-to-nuke-workflow/' },
                { text: 'Blender VFX 管线', link: '/zh/blender-vfx-pipeline/' },
                { text: '对比原版 Blender', link: '/zh/vs-stock-blender/' }
              ]
            },
            {
              text: '关联文档',
              items: [
                { text: 'Deep EXR', link: '/zh/industrial-cg-platform/features/deep-exr' },
                { text: 'EXR Overscan', link: '/zh/industrial-cg-platform/features/exr-overscan' },
                { text: '材质通道灯光 AOV', link: '/zh/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: 'ViewLayer 管理器', link: '/zh/industrial-cg-platform/features/viewlayer-manager' },
                { text: 'Industrial AOV Connector', link: '/zh/industrial-aov-connector/' },
                { text: 'Auto Light Shuffle', link: '/zh/auto-light-shuffle/' },
                { text: 'AIO-OCIO', link: '/zh/aio-ocio/' }
              ]
            }
          ],
          '/zh/blender-vfx-pipeline/': [
            {
              text: '流程案例',
              items: [
                { text: 'Blender 到 Nuke 工作流', link: '/zh/blender-to-nuke-workflow/' },
                { text: 'Blender VFX 管线', link: '/zh/blender-vfx-pipeline/' },
                { text: '对比原版 Blender', link: '/zh/vs-stock-blender/' }
              ]
            },
            {
              text: '关联文档',
              items: [
                { text: '快速开始', link: '/zh/industrial-cg-platform/guide/getting-started' },
                { text: '安装指南', link: '/zh/industrial-cg-platform/guide/installation' },
                { text: '开发追踪', link: '/zh/feature-tracking' },
                { text: 'Deep EXR', link: '/zh/industrial-cg-platform/features/deep-exr' },
                { text: 'EXR Overscan', link: '/zh/industrial-cg-platform/features/exr-overscan' },
                { text: '材质通道灯光 AOV', link: '/zh/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: 'ViewLayer 管理器', link: '/zh/industrial-cg-platform/features/viewlayer-manager' },
                { text: '版本发布记录', link: '/zh/industrial-cg-platform/releases/' }
              ]
            }
          ],
          '/zh/vs-stock-blender/': [
            {
              text: '流程案例',
              items: [
                { text: 'Blender 到 Nuke 工作流', link: '/zh/blender-to-nuke-workflow/' },
                { text: 'Blender VFX 管线', link: '/zh/blender-vfx-pipeline/' },
                { text: '对比原版 Blender', link: '/zh/vs-stock-blender/' }
              ]
            },
            {
              text: '关联文档',
              items: [
                { text: '快速开始', link: '/zh/industrial-cg-platform/guide/getting-started' },
                { text: '安装指南', link: '/zh/industrial-cg-platform/guide/installation' },
                { text: 'Deep EXR', link: '/zh/industrial-cg-platform/features/deep-exr' },
                { text: 'EXR Overscan', link: '/zh/industrial-cg-platform/features/exr-overscan' },
                { text: '材质通道灯光 AOV', link: '/zh/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: '阴影颜色', link: '/zh/industrial-cg-platform/features/shadow-color' },
                { text: 'ViewLayer 管理器', link: '/zh/industrial-cg-platform/features/viewlayer-manager' },
                { text: 'bQt 使用指南', link: '/zh/industrial-cg-platform/api/bqt-usage' },
                { text: 'Cycles 内核扩展', link: '/zh/industrial-cg-platform/api/cycles-kernel' },
                { text: '开发追踪', link: '/zh/feature-tracking' },
                { text: '版本发布记录', link: '/zh/industrial-cg-platform/releases/' }
              ]
            }
          ]
        },
        outline: { label: '本页目录' },
        docFooter: { prev: '上一页', next: '下一页' },
        lastUpdated: { text: '最后更新' },
        returnToTopLabel: '回到顶部',
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '深色模式',
      },
    },

    fr: {
      label: 'Français',
      lang: 'fr-FR',
      link: '/fr/',
      themeConfig: {
        nav: [
          {
            text: 'Industrial CG Platform',
            activeMatch: '(en|zh|fr)/(industrial-cg-platform|feature-tracking)',
            items: [
              {
                text: 'Plateforme',
                items: [
                  { text: 'Accueil Plateforme', link: '/fr/industrial-cg-platform/' },
                  { text: 'Suivi du développement', link: '/fr/feature-tracking' }
                ]
              },
              {
                text: 'Documentation',
                items: [
                  { text: 'Guide Utilisateur', link: '/fr/industrial-cg-platform/guide/getting-started' },
                  { text: 'Référence des Fonctions', link: '/fr/industrial-cg-platform/features/deep-exr' },
                  { text: 'Référence API', link: '/fr/industrial-cg-platform/api/' },
                  { text: 'Notes de Version', link: '/fr/industrial-cg-platform/releases/' }
                ]
              }
            ]
          },
          {
            text: 'Plugins',
            activeMatch: '(en|zh|fr)/(industrial-pipeline-tools|industrial-aov-connector|industrial-light-aov-splitter|aio-ocio|auto-light-shuffle)',
            items: [
              {
                text: 'Aperçu',
                items: [
                  { text: 'Guide des plugins', link: '/fr/industrial-pipeline-tools' }
                ]
              },
              {
                text: 'Plugins & Manuels',
                items: [
                  { text: 'Industrial AOV Connector', link: '/fr/industrial-aov-connector/' },
                  { text: 'Industrial Light AOV Splitter', link: '/fr/industrial-light-aov-splitter/' },
                  { text: 'AIO-OCIO', link: '/fr/aio-ocio/' },
                  { text: 'Auto Light Shuffle', link: '/fr/auto-light-shuffle/' }
                ]
              }
            ]
          },
          {
            text: 'Cas de Pipeline',
            activeMatch: '(en|zh|fr)/(blender-to-nuke-workflow|blender-vfx-pipeline|vs-stock-blender)',
            items: [
              { text: 'Workflow Blender vers Nuke', link: '/fr/blender-to-nuke-workflow/' },
              { text: 'Pipeline VFX Blender', link: '/fr/blender-vfx-pipeline/' },
              { text: 'vs Blender officiel', link: '/fr/vs-stock-blender/' }
            ]
          },
          { text: 'Tutoriels', link: '/fr/tutorials/', activeMatch: '/fr/tutorials/' },
          { text: 'Blog', link: '/blog/' },
          { text: 'Faire un don', link: '/fr/donate' },
          { text: 'À Propos', link: '/fr/industrial-cg-platform/about/' }
        ],
        sidebar: {
          '/fr/industrial-cg-platform/': [
            {
              text: 'Prise en Main',
              collapsed: false,
              items: [
                { text: 'À propos du projet', link: '/fr/industrial-cg-platform/about/' },
                { text: 'Premiers pas', link: '/fr/industrial-cg-platform/guide/getting-started' },
                { text: 'Installation', link: '/fr/industrial-cg-platform/guide/installation' },
                { text: 'Compilation depuis les sources', link: '/fr/industrial-cg-platform/guide/building-from-source' },
                { text: 'FAQ & Dépannage', link: '/fr/industrial-cg-platform/guide/faq' }
              ]
            },
            {
              text: 'Référence des Fonctions',
              collapsed: false,
              items: frFeatures
            },
            {
              text: 'Référence API',
              collapsed: true,
              items: frApi
            },
            {
              text: 'Notes de Version',
              collapsed: true,
              items: [
                { text: 'Index des versions', link: '/fr/industrial-cg-platform/releases/' }
              ]
            }
          ],
          '/fr/industrial-aov-connector/': [
            {
              text: 'Industrial AOV Connector',
              items: [
                { text: 'Aperçu', link: '/fr/industrial-aov-connector/' }
              ]
            },
            {
              text: "Manuel d'utilisation",
              collapsed: false,
              items: [
                { text: 'Introduction & Ordre de lecture', link: '/fr/industrial-aov-connector/manual/' },
                { text: 'Mode basique', link: '/fr/industrial-aov-connector/manual/basic-mode' },
                { text: 'Préférences', link: '/fr/industrial-aov-connector/manual/preference' },
                { text: 'Mode avancé', link: '/fr/industrial-aov-connector/manual/advanced-mode' },
                { text: 'Fake Deep', link: '/fr/industrial-aov-connector/manual/fakedeep' }
              ]
            }
          ],
          '/fr/industrial-light-aov-splitter/': [
            {
              text: 'Industrial Light AOV Splitter',
              items: [
                { text: 'Aperçu', link: '/fr/industrial-light-aov-splitter/' }
              ]
            },
            {
              text: "Manuel d'utilisation",
              collapsed: false,
              items: [
                { text: 'Introduction & Ordre de lecture', link: '/fr/industrial-light-aov-splitter/manual/' },
                { text: 'Utilisation & Directives', link: '/fr/industrial-light-aov-splitter/manual/usage' },
                { text: 'Configuration Auto-Shuffle', link: '/fr/industrial-light-aov-splitter/manual/nuke-setup' }
              ]
            }
          ],
          '/fr/aio-ocio/': [
            {
              text: 'AIO-OCIO',
              items: [
                { text: 'Aperçu', link: '/fr/aio-ocio/' }
              ]
            },
            {
              text: "Manuel d'utilisation",
              collapsed: false,
              items: [
                { text: 'Introduction & Compatibilité', link: '/fr/aio-ocio/manual/' },
                { text: 'Configuration Générale', link: '/fr/aio-ocio/manual/general-softwares' },
                { text: 'Gestion des Couleurs Blender', link: '/fr/aio-ocio/manual/blender-setup' }
              ]
            }
          ],
          '/fr/auto-light-shuffle/': [
            {
              text: 'Auto Light Shuffle',
              items: [
                { text: 'Aperçu & Installation', link: '/fr/auto-light-shuffle/' }
              ]
            }
          ],
          '/fr/blender-to-nuke-workflow/': [
            {
              text: 'Cas de Pipeline',
              items: [
                { text: 'Workflow Blender vers Nuke', link: '/fr/blender-to-nuke-workflow/' },
                { text: 'Pipeline VFX Blender', link: '/fr/blender-vfx-pipeline/' },
                { text: 'vs Blender officiel', link: '/fr/vs-stock-blender/' }
              ]
            },
            {
              text: 'Manuels associés',
              items: [
                { text: 'Deep EXR', link: '/fr/industrial-cg-platform/features/deep-exr' },
                { text: 'Overscan EXR', link: '/fr/industrial-cg-platform/features/exr-overscan' },
                { text: 'Passes par lobe de lightgroup', link: '/fr/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: 'Gestionnaire de ViewLayer', link: '/fr/industrial-cg-platform/features/viewlayer-manager' },
                { text: 'Industrial AOV Connector', link: '/fr/industrial-aov-connector/' },
                { text: 'Auto Light Shuffle', link: '/fr/auto-light-shuffle/' },
                { text: 'AIO-OCIO', link: '/fr/aio-ocio/' }
              ]
            }
          ],
          '/fr/blender-vfx-pipeline/': [
            {
              text: 'Cas de Pipeline',
              items: [
                { text: 'Workflow Blender vers Nuke', link: '/fr/blender-to-nuke-workflow/' },
                { text: 'Pipeline VFX Blender', link: '/fr/blender-vfx-pipeline/' },
                { text: 'vs Blender officiel', link: '/fr/vs-stock-blender/' }
              ]
            },
            {
              text: 'Manuels associés',
              items: [
                { text: 'Premiers pas', link: '/fr/industrial-cg-platform/guide/getting-started' },
                { text: 'Installation', link: '/fr/industrial-cg-platform/guide/installation' },
                { text: 'Suivi du développement', link: '/fr/feature-tracking' },
                { text: 'Deep EXR', link: '/fr/industrial-cg-platform/features/deep-exr' },
                { text: 'Overscan EXR', link: '/fr/industrial-cg-platform/features/exr-overscan' },
                { text: 'Passes par lobe de lightgroup', link: '/fr/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: 'Gestionnaire de ViewLayer', link: '/fr/industrial-cg-platform/features/viewlayer-manager' },
                { text: 'Notes de Version', link: '/fr/industrial-cg-platform/releases/' }
              ]
            }
          ],
          '/fr/vs-stock-blender/': [
            {
              text: 'Cas de Pipeline',
              items: [
                { text: 'Workflow Blender vers Nuke', link: '/fr/blender-to-nuke-workflow/' },
                { text: 'Pipeline VFX Blender', link: '/fr/blender-vfx-pipeline/' },
                { text: 'vs Blender officiel', link: '/fr/vs-stock-blender/' }
              ]
            },
            {
              text: 'Manuels associés',
              items: [
                { text: 'Premiers pas', link: '/fr/industrial-cg-platform/guide/getting-started' },
                { text: 'Installation', link: '/fr/industrial-cg-platform/guide/installation' },
                { text: 'Deep EXR', link: '/fr/industrial-cg-platform/features/deep-exr' },
                { text: 'Overscan EXR', link: '/fr/industrial-cg-platform/features/exr-overscan' },
                { text: 'Passes par lobe de lightgroup', link: '/fr/industrial-cg-platform/features/lightgroup-lobe-passes' },
                { text: "Couleur d'ombre", link: '/fr/industrial-cg-platform/features/shadow-color' },
                { text: 'Gestionnaire de ViewLayer', link: '/fr/industrial-cg-platform/features/viewlayer-manager' },
                { text: "Guide d'utilisation bQt", link: '/fr/industrial-cg-platform/api/bqt-usage' },
                { text: 'Extensions du noyau Cycles', link: '/fr/industrial-cg-platform/api/cycles-kernel' },
                { text: 'Suivi du développement', link: '/fr/feature-tracking' },
                { text: 'Notes de Version', link: '/fr/industrial-cg-platform/releases/' }
              ]
            }
          ]
        },
        outline: { label: 'Sur cette page' },
        docFooter: { prev: 'Précédent', next: 'Suivant' },
        lastUpdated: { text: 'Dernière mise à jour' },
        returnToTopLabel: 'Retour en haut',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Mode sombre',
      },
    },
  },

  themeConfig: {
    siteTitle: false,
    logo: '/logo.webp',
    socialLinks: [
      { icon: 'github', link: 'https://github.com/RolandVyens/industrial-cg-platform' },
      { icon: 'discord', link: 'https://discord.com/invite/qGyYXUNTnm' },
      { icon: 'youtube', link: 'https://www.youtube.com/@cgweave' },
      {
        icon: {
          svg: '<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Bilibili</title><path d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z"/></svg>',
        },
        link: 'https://space.bilibili.com/188888992',
        ariaLabel: 'Bilibili',
      },
      { icon: 'linkedin', link: 'https://www.linkedin.com/in/yankai-qi-50b624454/' },
    ],
    search: {
      provider: 'local',
    },
    editLink: {
      pattern: 'https://github.com/RolandVyens/industrial-cg-platform-docs/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the Blender License (GNU GPL v3 or later).',
      copyright: 'Copyright © 2026 RolandVyens',
    },
    nav: [
      {
        text: 'Industrial CG Platform',
        activeMatch: '(en|zh|fr)/(industrial-cg-platform|feature-tracking)',
        items: [
          {
            text: 'Platform',
            items: [
              { text: 'Platform Home', link: '/en/industrial-cg-platform/' },
              { text: 'Development Tracking', link: '/en/feature-tracking' }
            ]
          },
          {
            text: 'Documentation',
            items: [
              { text: 'User Guide', link: '/en/industrial-cg-platform/guide/getting-started' },
              { text: 'Features Reference', link: '/en/industrial-cg-platform/features/deep-exr' },
              { text: 'API Reference', link: '/en/industrial-cg-platform/api/' },
              { text: 'Release Notes', link: '/en/industrial-cg-platform/releases/' }
            ]
          }
        ]
      },
      {
        text: 'Plugins',
        activeMatch: '(en|zh|fr)/(industrial-pipeline-tools|industrial-aov-connector|industrial-light-aov-splitter|aio-ocio|auto-light-shuffle)',
        items: [
          {
            text: 'Overview',
            items: [
              { text: 'Plugin Directory', link: '/en/industrial-pipeline-tools' }
            ]
          },
          {
            text: 'Plugins & Manuals',
            items: [
              { text: 'Industrial AOV Connector', link: '/en/industrial-aov-connector/' },
              { text: 'Industrial Light AOV Splitter', link: '/en/industrial-light-aov-splitter/' },
              { text: 'AIO-OCIO', link: '/en/aio-ocio/' },
              { text: 'Auto Light Shuffle', link: '/en/auto-light-shuffle/' }
            ]
          }
        ]
      },
      {
        text: 'Pipeline Cases',
        activeMatch: '(en|zh|fr)/(blender-to-nuke-workflow|blender-vfx-pipeline|vs-stock-blender)',
        items: [
          { text: 'Blender to Nuke Workflow', link: '/en/blender-to-nuke-workflow/' },
          { text: 'Blender VFX Pipeline', link: '/en/blender-vfx-pipeline/' },
          { text: 'vs Stock Blender', link: '/en/vs-stock-blender/' }
        ]
      },
      { text: 'Tutorials', link: '/en/tutorials/', activeMatch: '/en/tutorials/' },
      { text: 'Blog', link: '/blog/' },
      { text: 'Donate', link: '/en/donate' },
    ],
    lastUpdated: {
      text: 'Last updated',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    }
  },

  lastUpdated: true,
  cleanUrls: true,
})
