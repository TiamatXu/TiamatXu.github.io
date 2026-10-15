# 本地迁移验证记录

后续导航和独立页面修正见 `tasks/navigation-pages-validation.md`；本文保留 2026-10-11 初次迁移的原始验证结果。

验证日期：2026-10-11。个人站点在 master 上迁移；初始工作区干净，起点 `5b8146a`。参考项目只读，验证结束仍为 master `7899039b6abdcd6fad4aad8071faa381ce962133`，工作区干净。

## 完成范围

- Next.js App Router、React、Fumadocs MDX 与文档布局；运行时、依赖和主题中已清除 Vue/VitePress。
- 60/60 份原始页面保留（首页和 59 篇文章），转换为 61 个 MDX 文件（包含新增笔记入口）。107 个代码块、79 个容器、5 张图片、218 个命令和 3 个原公共资源通过完整性校验。
- 48 个 info、1 个 tip、28 个 details、2 个 code-group 改为 Callout、Accordion、Tabs。真实内容中没有自定义或嵌套容器；嵌套 React 容器与错误语法有回归校验。
- 贡献图教程及其中四个 Vue 示例整体转换为 React/Node/MDX；首页和组件以 React 实现，其余正文、代码和元数据严格比对。历史 VitePress 部署文章保留为技术资料。
- 应用参考配色、系统无衬线字体、本地 JetBrains Mono、首页面板、导航和文章阅读样式。保留个人身份、评论、贡献图、BashBuilder 和图标展示。
- 文档地址统一为 `/notes/...`，导航和资源引用同步。移除旧部署 workflow，CI 只验证。未处理新闻、后端鉴权或上线；未推送。

## 页面与交互检查

使用一套生产预览，检查后已关闭预览进程与本轮浏览器标签页；1280px 桌面与 375px 移动视口串行验证，临时视口已 reset。

- 首页：个人身份、渐变光束、贡献面板、下拉导航、滚动后的浮动导航、文章目录展开、页脚与运行天数正常。贡献图使用 GitHub 实际快照：1838 次贡献、53 周，截止 2026-10-11；键盘聚焦显示真实日期和次数。
- Agent 介绍：折叠区实际展开，原正文完整显示。
- Java 基础：提示容器显示；LinkedListNode/RedBlackTreeNode、JDK Proxy/CGLIB 两组代码标签实际切换，泛型和表达式原样渲染。
- RAG 多格式文档解析：正文、表格、引用、代码、侧栏和目录正常，整页宽度分别等于 1280/375px；桌面中文导航修正后保持单行。
- BashBuilder：218 个命令分类；中文“权限”检索命中 chmod/umask；选择 git → status → -s 得到 `git status -s`，说明同步更新，复制反馈显示“已复制”；系统支持说明保留。
- 八股文备忘录的四张图片及 Claude Code 配置图片全部加载成功（naturalWidth 分别为 1398、601、780、1042、1575）。Icon Showcase 的 32 个图标显示正常。
- Giscus：原 repo/category ID、中文界面和 pathname 映射加载正常，实际观察浅色和深色评论界面同步。没有登录或发表内容。
- 搜索：中文“检索”和英文“RAG”均返回文章、段落和表格结果；中文搜索/目录/侧栏标签正常，高亮关键词可见。
- 移动端：首页菜单、文章侧栏可展开与关闭，贡献表局部滚动，整页没有横向溢出。

截图：[首页](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/migration-home.jpg)、[文章排版](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/migration-article.jpg)、[代码组切换](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/migration-code-group.jpg)。

## 失败原因与修复

1. Fumadocs 16.15.9 文本提取遇到粗体/斜体递归溢出。确认上游 issue #3604 后升级 core/base-ui 至 16.17.1；回归测试先失败再通过。未删格式或停用索引。
2. 搜索 HTTP 500：旧 `mandarin` 语言参数不适用于 16.17.1 的 ZBSearch。阅读源码后改用默认 multilingual/Intl.Segmenter 实现，中英文 HTTP 检查通过，新增回归测试；未增加额外分词依赖。
3. 页面发现旧翻译字段不生效、文章导航中文被压成多行。改用已安装 UI 的 `Translations` 类型定义及上下文键，缩短搜索框并防止导航文字换行；类型检查、构建及桌面/移动页面复验通过。

## 最终独立审查与修复

一次独立只读审查发现 2 项 Important、0 项 Critical、0 项 Minor。两项问题在同一修复阶段解决，随后重新执行全套验证。

1. 贡献图提示坐标错误：`backdrop-filter` 令首页面板成为固定定位的容器，而组件使用视口坐标，实测偏移 342.390625px。将提示通过 React Portal 挂到 `document.body`。复验进一步发现键盘聚焦引起平滑滚动，补上滚动和窗口变化时的定位更新及监听清理。同一 Tab 操作修复后水平和垂直偏差均为 0px，提示位于贡献格上方 8px；375px 移动端复验偏差也为 0px，提示完整位于视口内，整页宽度为 375px。
2. 集成教程遗漏样式依赖：拆出实际使用的贡献图样式，教程明确复制并导入该样式与颜色变量，说明数据文件、路径别名、深色主题和外部站点 `showGuide={false}`。新增测试在修复前 exit 1，报错 `The copied MDX recipe has no stylesheet imports; contribution cells are invisible.`；修复后该测试 exit 0，最终全套 12/12 通过。只更新已有贡献图教程适配清单，原始内容基线不变。

定位证据：[修复前截图](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/migration-tooltip-before.jpg)、[修复前坐标](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/migration-tooltip-before.json)、[修复后截图](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/migration-tooltip-after.jpg)、[修复后坐标](/Users/tiamat/.codex/visualizations/2026/10/11/01a129f7-a012-71f1-bf48-9ecc6d8d0c48/migration-tooltip-after.json)。

审查中保留以下范围判断：

- BashBuilder 保留原解析逻辑；引号、组合短选项和无尾空格补全的原有限制未扩展成完整 shell 解析器。
- 用户允许网址变化；保留 Giscus pathname 映射，旧路径的讨论不会自动搬到新路径。
- 教程自动更新 YAML 是原有可选示例，保持原代码；本轮不实施部署或调度。
- 已验证远程图片当前加载与 Giscus 面板显示；未来图源可用性、登录发言和生产部署不属于已执行的验证。
- 保留字体与图标的已有许可证；参考仓库及其授权记录只读。

## 尚有提示与验证边界

- 完整构建 exit 0，但 CSS 优化器保留 2 条 `::highlight(fd-search)` 伪元素识别警告。实际搜索和关键词高亮已验证；没有抑制警告。
- 浏览器没有捕获应用 error；Giscus 在新文章路径提示 `Discussion not found. A new discussion will be created if a comment/reaction is submitted.`，评论面板正常显示。这些路径尚无对应讨论，未通过发评论创建它们。
- 5 张远程图片目前均加载成功，后续可用性取决于原图源。Giscus 的登录和发表评论没有执行；本轮没有部署验证。

## 命令输出

以下命令全部 exit 0；输出文字和数值原样保留，仅去掉终端颜色控制字符与行尾空格。[原始构建日志](/private/tmp/tiamat-migration-final-build.log)保留完整终端输出。高开销命令串行执行，完整构建使用 1 个 worker。

### `pnpm test` — exit 0

```text
> tiamatxu-personal-site@2.0.0 test /Users/tiamat/Project/TiamatXu.github.io
> tsx --test tests/*.test.ts

✔ all 218 original commands appear exactly once in the category browser (1.215375ms)
✔ command, flag and subcommand suggestions preserve existing data (0.326542ms)
✔ parsing and explanation retain positional arguments and macOS warnings (0.429125ms)
✔ Fumadocs indexes bold and italic article text without recursion (7.158125ms)
✔ Fumadocs default search tokenizes mixed Chinese and English text (17.690166ms)
✔ MDX fingerprints preserve literal tags and expressions inside code blocks (3.591917ms)
✔ fidelity checker detects removed prose and code examples (1.043125ms)
✔ invalid MDX and leftover Vue setup markup are rejected explicitly (4.867125ms)
✔ nested React containers parse without hiding the inner content (1.264167ms)
✔ contribution parser joins tooltips by cell ID and sorts days across weeks (11.22225ms)
✔ missing, malformed and duplicate GitHub data cause explicit errors (0.481667ms)
✔ contribution integration recipe provides visible grid styles and their variables (13.509709ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 406.817709
```

### `pnpm typecheck` — exit 0

```text
> tiamatxu-personal-site@2.0.0 typecheck /Users/tiamat/Project/TiamatXu.github.io
> fumadocs-mdx && next typegen && tsc --noEmit

[MDX] generated files in 9.082459ms
Generating route types...
[MDX] generated files in 7.605457999999999ms
✓ Types generated successfully
```

### `NEXT_TELEMETRY_DISABLED=1 pnpm build` — exit 0

```text
> tiamatxu-personal-site@2.0.0 build /Users/tiamat/Project/TiamatXu.github.io
> next build --webpack

▲ Next.js 16.4.0 (webpack)
✓ Running next.config.mjs took 27ms
- Experiments (use with caution):
  · cpus: 1

[MDX] generated files in 86.82174999999995ms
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

✓ Compiled successfully in 3.9s
  Running TypeScript ...
  Finished TypeScript in 1748ms ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/66) ...
  Generating static pages using 1 worker (16/66)
  Generating static pages using 1 worker (32/66)
  Generating static pages using 1 worker (49/66)
✓ Generating static pages using 1 worker (66/66) in 1046ms
  Finalizing page optimization ...
  Collecting build traces ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/search
├   /notes/[[...slug]]
│ ├ ● /notes
│ ├ ● /notes/about/author
│ ├ ● /notes/about/website
│ └ ● [+57 more paths]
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

PASS content: 60/60 original pages, 61 MDX files, 107 code blocks, 79 containers, 5 image references.
PASS fidelity: prose, metadata, code, images; 218 command modules and 3 original assets unchanged.
Documented adaptation: contribution guide and four examples converted to React/Node/MDX; all other original content unchanged.
```

### `pnpm check:links` — exit 0

```text
> tiamatxu-personal-site@2.0.0 check:links /Users/tiamat/Project/TiamatXu.github.io
> tsx scripts/check-links.ts

PASS links: 61 routes, 135 internal links/navigation entries, 0 local images; all targets and anchors resolve.
```

### `pnpm check:rendered（生产预览期间）` — exit 0

```text
> tiamatxu-personal-site@2.0.0 check:rendered /Users/tiamat/Project/TiamatXu.github.io
> tsx scripts/check-rendered.ts

PASS rendered: 61 pages, 2488 internal links, 826 anchors, 25 local assets; all HTTP targets resolve.
PASS endpoints: search RAG (60 results), 检索 (60 results), sitemap 61 URLs, robots, missing-page 404.
```

清理检查原样输出：

```text
PASS cleanup: no Vue source files, runtime dependencies, VitePress configuration, old theme or deploy workflow; git diff --check exit 0.
```

预览通过 Ctrl-C 主动停止（进程 exit 130）。进程检查原样输出：

```text
PASS processes: no remaining Next.js, typecheck or rendered-check processes.
```
