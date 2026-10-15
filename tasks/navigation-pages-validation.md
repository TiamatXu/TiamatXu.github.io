# 导航与独立页面修正验证

验证日期：2026-10-15。修正范围为迁移后的原菜单结构和独立页面；未新增依赖、未推送或部署。初始仅 `next-env.d.ts` 有未提交改动，验证结束后逐字节恢复，未纳入本次提交。

## 修正结果

- 顶栏恢复「BashBuilder、备忘录、AI 专栏、项目、关于」的名称、顺序和原有子菜单。项目菜单保留 Github / 开发项目 / 其他三组及原链接文字；「空列表」为不可点击占位项。原先注释掉的菜单不启用。
- 首页、文章和独立页面共用同一套顶栏。桌面与移动端均保留层级；切换顶级菜单时只展开一个，选择站内链接后关闭移动导航。
- 首页、关于作者、关于本站、BashBuilder、贡献图项目使用明确的 App Router React 页面，不通过 MDX 或 Fumadocs 文档布局渲染。关于两页保留现有正文。
- 55 篇原始文章继续使用 MDX，新增笔记入口也使用 MDX，共 56 个 MDX 和 5 个独立 React 页面。原 60 份页面的正文、元数据、代码和图片仍逐项核对；原始校验基线未修改。
- 原 `page: true` 信息仅作为独立页面元数据记录保留，不参与文档布局选择。删除独立页的 MDX 外壳、失效侧栏条目和无用 MDX 组件注册；站内链接与 sitemap 已同步。

| 独立页面 | 地址 |
| --- | --- |
| 首页 | `/` |
| 关于作者 | `/about/author` |
| 关于本站 | `/about/website` |
| BashBuilder | `/bash-builder` |
| GitHub 贡献图组件 | `/project/contribution-graph` |

## 复现与实际页面检查

- 菜单渲染测试补齐 App Router 测试上下文后，先复现旧的「笔记 / AI 专栏」合并和子菜单缺失（exit 1）；修正后完整测试 13/13 通过。
- 首轮类型检查发现旧生成类型仍引用已移动首页，以及内容核对脚本的索引类型错误；清理 `.next` 内过期的生成类型并修正声明后通过。恢复原有 `next-env.d.ts` 后再次执行 `tsc --noEmit`，exit 0。
- 桌面 1280px：实际展开项目和关于菜单；从关于本站跳转到关于作者，两页均没有文档侧栏、目录或文章编辑导航。BashBuilder 和贡献图项目也使用独立布局。
- 移动 375px：展开原 AI / 项目子菜单，跳转到 RAG 文章、BashBuilder 和贡献图项目；整页没有横向溢出。BashBuilder 输入 `git status -s` 正常显示命令解释与选项补全；贡献图显示真实快照。
- 连续展开两个顶级菜单时曾同时留开；加入原生互斥分组后，同一操作仅保留「项目」展开。
- 共用顶栏曾覆盖移动侧栏内部关闭按钮。读取实际命中元素确认点击落到了「关闭导航」，原因是顶栏 z-index 50 高于侧栏的 40。调整文档顶栏为 30 后，实际命中「关闭侧栏」，点击后 `aria-expanded` 为 `false`。
- 最终 HTTP 检查 61 页，明确断言 5 个独立页面没有文档布局、56 个文章/入口保留 Fumadocs 布局，并检查每页都有站点导航。
- 浏览器未捕获应用 error。Giscus 仍提示新路径暂无对应讨论；没有登录或发言。
- 所有构建、类型检查、浏览器检查串行运行。预览用完通过 Ctrl-C 关闭（exit 130），本轮标签页已关闭，视口已 reset。

截图：[顶栏与项目分组](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/navigation-home.jpg)、[关于本站独立页面](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/standalone-website.jpg)。

复验证据：[菜单修正前](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/navigation-exclusive-before.json)、[菜单修正后](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/navigation-exclusive-after.json)、[侧栏命中修正前](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/navigation-sidebar-before.json)、[侧栏命中修正后](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/navigation-sidebar-after.json)。

## 命令输出

下列命令全部 exit 0。文字和数值原样保留，仅去掉终端颜色控制字符与行尾空格；[原始构建日志](/private/tmp/tiamat-nav-pages-build.log)保留完整输出。构建仍有两条既有的搜索高亮 CSS 优化警告，未抑制或隐藏。

### `pnpm test` — exit 0

```text
> tiamatxu-personal-site@2.0.0 test /Users/tiamat/Project/TiamatXu.github.io
> tsx --test tests/*.test.ts

✔ all 218 original commands appear exactly once in the category browser (1.646083ms)
✔ command, flag and subcommand suggestions preserve existing data (0.576792ms)
✔ parsing and explanation retain positional arguments and macOS warnings (0.554875ms)
✔ Fumadocs indexes bold and italic article text without recursion (5.533625ms)
✔ Fumadocs default search tokenizes mixed Chinese and English text (17.716792ms)
✔ MDX fingerprints preserve literal tags and expressions inside code blocks (5.428583ms)
✔ fidelity checker detects removed prose and code examples (1.576417ms)
✔ invalid MDX and leftover Vue setup markup are rejected explicitly (5.920458ms)
✔ nested React containers parse without hiding the inner content (1.096042ms)
✔ contribution parser joins tooltips by cell ID and sorts days across weeks (11.424375ms)
✔ missing, malformed and duplicate GitHub data cause explicit errors (0.932084ms)
✔ contribution integration recipe provides visible grid styles and their variables (17.4485ms)
✔ the rendered top navigation preserves the original menu names and hierarchy (141.679292ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 852.543583
```

### `pnpm typecheck` — exit 0

```text
> tiamatxu-personal-site@2.0.0 typecheck /Users/tiamat/Project/TiamatXu.github.io
> fumadocs-mdx && next typegen && tsc --noEmit

[MDX] generated files in 9.426000000000016ms
Generating route types...
[MDX] generated files in 7.325874999999996ms
✓ Types generated successfully
```

### `NEXT_TELEMETRY_DISABLED=1 pnpm build` — exit 0

```text
> tiamatxu-personal-site@2.0.0 build /Users/tiamat/Project/TiamatXu.github.io
> next build --webpack

▲ Next.js 16.4.0 (webpack)
✓ Running next.config.mjs took 32ms
[MDX] generated files in 129.78787499999999ms
- Experiments (use with caution):
  · cpus: 1

  Creating an optimized production build ...
Found 2 warnings while optimizing generated CSS:

Issue #1:
│     }
│   }
│   .\[\&_\:\:highlight\(fd-search\)\]\:text-fd-primary ::highlight(fd-search) {
┆                                                                   ^-- 'highlight' is not recognized as a valid pseudo-element. Did you mean ':highlight' (pseudo-class) or is this a typo?
┆
│     color: var(--color-fd-primary);
│   }

Issue #2:
│     color: var(--color-fd-primary);
│   }
│   .\[\&_\:\:highlight\(fd-search\)\]\:underline ::highlight(fd-search) {
┆                                                             ^-- 'highlight' is not recognized as a valid pseudo-element. Did you mean ':highlight' (pseudo-class) or is this a typo?
┆
│     text-decoration-line: underline;
│   }

✓ Compiled successfully in 4.5s
  Running TypeScript ...
  Finished TypeScript in 1669ms ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/66) ...
  Generating static pages using 1 worker (16/66)
  Generating static pages using 1 worker (32/66)
  Generating static pages using 1 worker (49/66)
✓ Generating static pages using 1 worker (66/66) in 1037ms
  Finalizing page optimization ...
  Collecting build traces ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /about/author
├ ○ /about/website
├ ƒ /api/search
├ ○ /bash-builder
├   /notes/[[...slug]]
│ ├ ● /notes
│ ├ ● /notes/doc-site/vitepress-deployment-guide
│ ├ ● /notes/linux/global-zsh-configuration
│ └ ● [+53 more paths]
├ ○ /project/contribution-graph
├ ○ /robots.txt
└ ○ /sitemap.xml


○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand
```

### `pnpm check:content` — exit 0

```text
> tiamatxu-personal-site@2.0.0 check:content /Users/tiamat/Project/TiamatXu.github.io
> tsx scripts/check-content.ts

PASS content: 60/60 original pages, 56 MDX articles/indexes, 5 standalone React pages, 107 code blocks, 79 containers, 5 image references.
PASS fidelity: prose, metadata, code, images; 218 command modules and 3 original assets unchanged.
Documented adaptation: contribution guide and four examples converted to React/Node/MDX; all other original content unchanged.
```

### `pnpm check:links` — exit 0

```text
> tiamatxu-personal-site@2.0.0 check:links /Users/tiamat/Project/TiamatXu.github.io
> tsx scripts/check-links.ts

PASS links: 61 routes, 141 internal links/navigation entries, 0 local images; all targets and anchors resolve.
```

### `pnpm check:rendered` — exit 0

```text
> tiamatxu-personal-site@2.0.0 check:rendered /Users/tiamat/Project/TiamatXu.github.io
> tsx scripts/check-rendered.ts

PASS rendered: 61 pages, 2552 internal links, 826 anchors, 28 local assets; all HTTP targets resolve.
PASS layouts: 5 standalone React pages without document rails; 56 Fumadocs article/index pages; shared navigation on every page.
PASS endpoints: search RAG (60 results), 检索 (60 results), sitemap 61 URLs, robots, missing-page 404.
```

恢复原有 `next-env.d.ts` 后执行 `pnpm exec tsc --noEmit`：exit 0，无输出。
