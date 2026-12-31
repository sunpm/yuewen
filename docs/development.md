# 开发说明

实例运行于 Cloudflare Workers + D1，本地开发、部署和更新见[自部署说明](self-host-cloudflare.md)。Netlify 按根目录的 `netlify.toml` 将 Astro 官网发布到根目录、PC 公开示例发布到 `/me/`。旧 `/demo` 链接保留查询参数跳转。个人 Worker 仍从根路径提供 PC 和 H5。

PC：React/Vite，`web/`；H5：Vue/Vant，`web-mobile/`；共用图表、采集契约和导出见 `client/`、`shared/`。`pnpm build` 顺序生成 `dist/` 和 `dist/m/`。构建后执行类型检查可同时得到 Vant 自动生成的声明文件。

`pnpm dev` 启动 Vite PC、H5 和 Wrangler local；首次先运行 `pnpm build`、`pnpm db:local`。若只验证部署产物，运行 `pnpm dev:api` 并打开 8787。开发入口与生产入口有明确安全边界，禁止将本地入口部署到公网。

验证：`pnpm test`、`pnpm test:d1`、`pnpm typecheck`、`pnpm lint`、`pnpm build`、`pnpm check:worker`。后者只做 dry-run；真正部署命令 `pnpm run deploy:init` 和 `pnpm run deploy` 需由实例部署者主动执行。

## 官网与公开文档

从完整仓库运行以下命令，推荐 Node.js 24 LTS 的最新补丁版本和 pnpm 10.9.0。官网依赖与锁文件在 `site/`，既有个人实例的构建仍从仓库根目录运行。

```sh
pnpm --dir site install --frozen-lockfile
pnpm --dir site dev
```

本地默认地址为 `http://localhost:4321/`，指南入口为 `/docs/`。首页从共享示例生成器取数，字体和标志从仓库既有资产构建。用户指南维护在 `site/src/content/docs/docs/`，侧栏顺序由 `site/astro.config.mjs` 管理。

使用 `pnpm --dir site build` 构建，`pnpm --dir site preview` 查看含 Pagefind 全文搜索的静态产物。发布官网时，在构建环境中将 `SITE_URL` 设为最终官网的完整源地址，托管 `site/dist/`，保留目录索引和 `404.html`。官网不需要应用 Worker、D1 或微信读书凭据。

### 连同交互示例预览

仅运行 Astro 时，首页和年鉴可以打开，但 `/me/` 由单独的 React 构建提供。需要检查首页按钮、书架与导出时，在仓库根目录按以下顺序运行。每次重新构建 Astro 后都要重新生成 `me/`。

```sh
pnpm install --frozen-lockfile
pnpm --dir site install --frozen-lockfile
pnpm --dir site build
pnpm exec vite build --base=/me/ --outDir=../site/dist/me
pnpm --dir site preview
```

打开终端显示的地址，从首页点「试用交互示例」，应看到 2025 阅读年鉴。静态预览不模拟 Netlify 的重定向规则。
