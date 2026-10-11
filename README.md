# Tiamat Xu 个人网站

记录所学与实践。使用 Next.js App Router、React 与 Fumadocs，内容由 MDX 集合生成。

## 本地运行

需要 Node.js 22 或更新版本，以及 pnpm 10.27.0。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 `http://127.0.0.1:3000`。生产预览依次执行 `pnpm build`、`pnpm start`；先关闭已有服务，再运行另一套。

```sh
pnpm test
pnpm typecheck
pnpm check:content
pnpm check:links
pnpm build
```

生产预览运行时，还可执行 `pnpm check:rendered`，检查所有页面实际渲染的站内链接、锚点、资源、搜索、sitemap 和 robots。

## 内容与组件

- `content/site/index.mdx`：首页内容入口。
- `content/docs/**/*.mdx`：文章。`index.mdx` 对应目录入口，其余文件对应 `/notes/目录/文件名`。
- `content/docs/**/meta.json`：文档顺序与侧栏分组。
- `src/components/`：React 首页、导航、Giscus、贡献图、图标与 BashBuilder。
- `src/features/bash/`：218 个命令模块及解析逻辑。
- `src/styles/tokens.css`：参考站点的蓝灰、铜、金色与字体配置。
- `public/`：图片与静态资源。

正文使用 Fumadocs 的 `Callout`、`Accordions` / `Accordion`、`Tabs` / `Tab`。组件在 `src/mdx-components.tsx` 注册。代码示例放在代码围栏中；正文里的字面 `{`、`<` 用实体或行内代码表达，HTML 属性遵循 React 的写法。

```mdx
<Callout type="info" title="提示">

提示正文。

</Callout>

<Accordions>
<Accordion title="展开详情">

详情正文。

</Accordion>
</Accordions>

<Tabs items={['Java', 'TypeScript']}>
<Tab value="Java">

第一个代码示例。

</Tab>
<Tab value="TypeScript">

第二个代码示例。

</Tab>
</Tabs>
```

贡献图使用仓库中的真实 GitHub 数据快照，构建无需实时联网抓取。手动更新：

```sh
pnpm fetch-contributions
```

抓取失败会显式退出，原快照保持不变。Giscus 沿用个人仓库和分类，按页面路径映射评论。

## 迁移记录

60 篇原始内容转换为 61 个 MDX 文件（包含新增笔记入口），保留正文、图片、代码和元数据；贡献图教程及示例更新为 React/Node/MDX。`tasks/migration-baseline.json` 和 `tasks/migration-adaptations.json` 保存逐篇校验基线与明确改写。计划与验证见 `tasks/migration-plan.md`、`tasks/migration-validation.md`。

现存 VitePress 文章属于历史内容，正文保留，但本站不包含 Vue 运行时或旧主题。根目录既有任务笔记是历史记录。

本轮仅完成本地迁移，未配置新闻、后端鉴权或部署，也未上线、切换域名或推送。过时的 GitHub Pages 工作流已移除；CI 只检查与构建。

## 许可

[MIT](LICENSE)，Copyright © 2025.12-present TiamatXu。

JetBrains Mono 字体许可见 `LICENSES/JetBrainsMono-OFL.txt`。保留图标路径来自 vuejs/theme，许可见 `LICENSES/vuejs-theme-MIT.txt`。视觉依据只读参考项目 Ref-web master `7899039b6`。
