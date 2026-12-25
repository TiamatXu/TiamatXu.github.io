# Tiamat Xu 个人网站

记录所学与实践。使用 Next.js App Router、React 与 Fumadocs，内容由 MDX 集合生成。

## 本地运行

需要 Node.js 22 或更新版本、pnpm 10.27.0 和 Git。标有 `lastUpdated: true` 的文章从 Git 提交记录读取更新时间。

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

生产预览运行时，执行 `pnpm check:rendered`，检查中英文页面的栏目、原生容器、站内路径、规范网址、锚点、资源、搜索结果、sitemap 和 robots。

## 中英文

中文是默认语言，公开地址省略 `/zh`。英文地址以 `/en` 开头。顶栏语言选择器在切换时保留当前路径、查询参数与锚点。左上角显示站名和一级栏目，英文模式下「AI 专栏」显示为「AI」。

在原文旁添加同名的 `*.en.mdx` 和对应的 `meta.en.json` 即可维护英文正文和目录。标题翻译后用 `## Core components [#核心组件]` 这样的写法保留原文章节锚点。Agent、RAG 和全栈八股文的介绍页已有英译，其余文章在英文界面标明正文为中文原文。BashBuilder 的命令说明与示例保留原文。

## 内容与组件

- `src/app/[lang]/(site)/`：首页、关于作者、关于本站、BashBuilder 和贡献图项目，使用独立 React 页面，共用站点导航与页脚。
- `content/docs/**/*.mdx`：文章。`index.mdx` 对应目录入口，其余文件对应 `/notes/目录/文件名`。
- `content/docs/**/meta.json` 用 `root: true` 划分独立栏目，左栏和翻页只显示本栏文章。没有独立目录的文章保留本页目录。
- `src/components/`：React 首页、导航、Giscus、贡献图、图标与 BashBuilder。
- `src/lib/site.ts` 维护中英文顶栏、菜单层级与一级栏目归属，首页、独立页面和文章共用。
- `src/lib/standalone-pages.ts`：独立页面的地址、正文与原始元数据记录。
- `src/features/bash/`：218 个命令模块及解析逻辑。
- `src/styles/tokens.css` 定义参考站点的两套配色与字体，`src/styles/home.css` 控制首页布局。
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

60 份原始页面保留为 55 篇 MDX 文章和 5 个独立 React 页面。首页目录沿用顶栏分组，「更多笔记」通往项目练习、热点观察、文档型网站和图标展示。原站 107 个代码示例中，103 个原样保留，贡献图教程的 4 个示例改为 React、Node 和 MDX。图标页直接导入 React 组件。`tasks/migration-baseline.json` 和 `tasks/migration-adaptations.json` 保存逐篇校验基线与明确改写。

全栈八股文、Linux、RAG、Agent、热点观察、文档型网站和 TODO 各有独立目录。原站 Java 目录中未发布的 9 个标题以不可点击的文字显示，不参与翻页。Windows OS Bug、AI 应用核心知识、AI Coding Guide、贡献图教程、图标展示没有左栏。

顶栏保持「BashBuilder、备忘录、AI 专栏、项目、关于」及原子菜单分组。「空列表」保留为不可点击的占位项。关于页面地址为 `/about/author`、`/about/website`；工具与项目地址为 `/bash-builder`、`/project/contribution-graph`。

初次迁移记录见 `tasks/migration-plan.md`、`tasks/migration-validation.md`；导航和独立页面修正的验证见 `tasks/navigation-pages-validation.md`。

现存 VitePress 文章属于历史内容，正文保留，但本站不包含 Vue 运行时或旧主题。根目录既有任务笔记是历史记录。

本轮仅完成本地迁移，未配置新闻、后端鉴权或部署，也未上线、切换域名或推送。过时的 GitHub Pages 工作流已移除；CI 只检查与构建。

## 许可

[MIT](LICENSE)，Copyright © 2025.12-present TiamatXu。

JetBrains Mono 字体许可见 `LICENSES/JetBrainsMono-OFL.txt`。保留图标路径来自 vuejs/theme，许可见 `LICENSES/vuejs-theme-MIT.txt`。视觉依据只读参考项目 Ref-web master `7899039b6`。
