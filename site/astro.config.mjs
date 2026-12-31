import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: process.env.SITE_URL,
  integrations: [
    starlight({
      title: '阅纹',
      logo: { light: '../brand/symbol.svg', dark: '../brand/logo-mark-dark.svg', alt: '' },
      favicon: '/favicon.svg',
      locales: { root: { label: '简体中文', lang: 'zh-CN' } },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/sunpm/yuewen' }],
      sidebar: [
        {
          label: '开始使用',
          items: [{ slug: 'docs' }, { slug: 'docs/deploy' }, { slug: 'docs/connection' }],
        },
        { label: '阅读档案', items: [{ slug: 'docs/report' }, { slug: 'docs/export' }] },
        { label: '实例管理', items: [{ slug: 'docs/maintenance' }] },
        { label: '帮助', items: [{ slug: 'docs/troubleshooting' }] },
      ],
      customCss: ['./src/styles/docs.css'],
    }),
  ],
})
