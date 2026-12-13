# 像素书房重构验收报告

日期：2026-12-13。状态：本地待预览确认；未提交或推送正式版本。

## 审计与备份

- 实际项目路径为 `/Users/zm/Desktop/个人网站`，聊天工作目录 `/Users/zm/Documents/个人网站` 原先不存在。
- 原本地 HEAD：43459ba；远程 main：b4d59d7。提交历史不同，原本地有修改及未追踪的新房间资源；新版有效源文件与远程基线核对一致，额外本地归档与个人材料完整保留在备份。
- 为避免覆盖未提交成果，保留整个原始目录，并从远程 main 建立干净重构分支。未使用 reset --hard、强推或历史覆盖。
- 本地分支：refactor/pixel-standalone-20261213，基于远程 main b4d59d7，改动尚未提交。
- GitHub 备份分支：backup/pre-pixel-refactor-20261213，已推送，指向 b4d59d7。
- 完整本地备份：`/Users/zm/Desktop/个人网站-重构备份-20261213/原始项目`，含 .git、未提交文件、个人文档与配置；同目录另有 local-complete-backup.tgz 和 baseline-dist。
- 原 .vercel 项目关联已保留。仓库、线上项目、域名、Token 未修改。
- 远程 main 核验仍为 b4d59d7；本次仅推送备份分支。删除记录将在用户确认后的同一发布提交中同步 main。

## 目录对比

```text
之前                                  之后
src/pages/index.astro（正则提取旧页）   src/pages/index.astro（仅组装）
src/pages/*-z.astro、contact.astro       无旧路由
src/pages/projects/[slug].astro         无独立旧项目路由
src/pages/art/[slug].astro              无独立旧作品路由
src/layouts/Layout.astro               src/components/（7 个组件）
src/data/projects.js、artSeries.js      src/data/（8 个 JSON 数据文件）
src/scripts/site.js                    src/scripts/room.js
src/styles/global.css、studio.css      src/styles/room.css
public/pixel-study/room.css、room.js    已纳入源码构建与资源指纹
public/ip/（旧角色图）                   已移除
.github/workflows/vercel-deploy.yml    已移除，沿用原生 Git 集成
本地个人文档、设计预览及归档页面       仅保存在工程外备份
                                      scripts/、tests/、docs/、AGENTS.md
```

旧构建 19 个页面约 55MB；新构建 1 个页面约 24MB。public 仅保留新版实际引用资源及字体许可。

## 已删除文件及原因

以下为 Git 可追踪删除，发布时与新增文件一并提交：

| 文件 | 原因 |
| --- | --- |
| .github/workflows/vercel-deploy.yml | 废弃的重复部署机制，现有 Vercel 原生 Git 集成继续负责发布 |
| src/pages/student-z.astro | 学习及技能内容迁出后旧路由废弃 |
| src/pages/work-z.astro | 工作内容迁出后旧路由废弃 |
| src/pages/artist-z.astro | 旧艺术目录页，当前入口由房间菜单承担 |
| src/pages/explorer-z.astro | 旧探索身份页，现有地图和物品交互独立实现 |
| src/pages/contact.astro | 邮箱与当前房间文案已独立存储 |
| src/pages/projects/[slug].astro | 项目内容使用房间弹窗 |
| src/pages/art/[slug].astro | 作品内容使用房间画廊 |
| src/layouts/Layout.astro | 旧导航及页面布局无使用者 |
| src/scripts/site.js | 旧页面动画与导航逻辑无使用者 |
| src/styles/global.css | 旧网站全局样式无使用者 |
| src/styles/studio.css | 过渡版工作室样式无使用者 |
| src/data/projects.js | 有效内容迁至 projects.json；不可达旧 performance-and-visuals 模板移除 |
| src/data/artSeries.js | 有效内容迁至 artworks.json，去除旧展示字段 |
| public/pixel-study/room.css | 迁至 src/styles/room.css；去除被覆盖的旧动画/头像声明 |
| public/pixel-study/room.js | 迁至 src/scripts/room.js，改用统一数据来源 |
| public/art/concept-sketch.jpg | 当前新版没有引用 |
| public/art/line-study-cat.jpg | 当前新版没有引用 |
| public/art/line-study-clown.jpg | 当前新版没有引用 |
| public/art/moments-9870.jpg | 当前《瞬间》只使用两张 JPG，无引用 |
| public/art/winter-observation-01.jpg | 远程遗留图片，原本地已删除，新版没有引用 |
| public/art/winter-observation-02.jpg | 同上 |
| public/art/winter-observation-03.jpg | 同上 |
| public/education/sydney-university-testamur.jpg | 未使用的另一份证书资源；保留实际引用 sydney-testamur.jpg |
| public/education/victoria-university-testamur.jpg | 未使用的另一份证书资源；保留实际引用 victoria-testamur.jpg |
| public/ip/all-z.png | 旧角色装饰，无引用 |
| public/ip/artist-z.png | 旧角色装饰，无引用 |
| public/ip/explorer-z.png | 旧角色装饰，无引用 |
| public/ip/student-z.png | 旧角色装饰，无引用 |
| public/ip/work-z.png | 旧角色装饰，无引用 |
| public/ip/四个Z完整透明抠图-去绿.png | 旧角色装饰，无引用 |

共 31 个追踪文件删除/迁出。未使用图片共 15 个。旧 GSAP 依赖移除。

原本地未追踪的 studio-archive.astro、.Rhistory、design-previews、.learnings、内容策划、三份简历 PDF 与面试 XMind 均保存在外部完整原始目录中，不进入新工程或部署。它们原本不在 main，无需伪造 Git 删除记录。旧 dist/.astro 不沿用，重新生成。

## 内容迁移位置

| 内容 | 新文件 |
| --- | --- |
| 首页标题、11 热区、图片说明 | src/data/room.json |
| 两段自我介绍、联系方式、公众号封面/链接、地图说明 | src/data/profile.json |
| 四份实习经历、两份学习经历、六类技能、ESG 证书 | src/data/resume.json |
| 两个项目案例、五篇研究手记及所有小节 | src/data/projects.json |
| 五组作品、图片、社团介绍与外链 | src/data/artworks.json |
| 小说、城市摆件、茶和三条生活碎片 | src/data/objects.json |
| 沙发五个问题及回答 | src/data/dialogues.json |
| 八个菜单、目标关联、返回/关闭等文案 | src/data/navigation.json |

菜单按钮标题从对应内容标题读取；个人介绍由脚本直接导入数据。无旧页面 ?raw 导入、set:html 或正则提取 HTML。一次性迁移脚本未放入正式工程。

## 验证结果

- 完整清理生成目录并重新构建成功，产物仅 dist/index.html；18 个旧页面不再生成。
- 1440×1000 和 390×844 Chromium 回归通过，11 热区、38 模板、所有菜单层级与返回、两段人物对话、五组沙发对话、物品弹窗、夜晚开关、Escape/方向键通过。
- 所有模板的标题、去除排版空白后的全文、图片路径/alt、外链与原始新版逐项一致；只排除原本不可达的 performance-and-visuals 旧模板。
- 两种尺寸首页逐像素截图一致。电脑菜单、实习、学习、技能、《瞬间》、《交织》、沙发对话、小说物品、地图九类弹窗逐像素一致。
- 测试访问内容里的所有本地图片/链接，均返回 200；浏览器无脚本异常，首页无横向溢出。
- 两张《瞬间》同一行、四张《交织》两列，以及现有图片打开大图行为保持不变。
- 字体文件、房间、人物图与地图资源保留；入场动画时长、夜晚过渡与 reduced-motion 规则保留。
- 七个微信外链请求返回 HTTP 200，但遇到微信验证页，正文可读性不能由自动测试确认。
- Astro 从 7.1.6 更新至同一主版本 7.5.1 并固定版本；移除 GSAP，锁文件同步更新。安全检查由 12 项（含严重/高危）降至 4 项中等级间接依赖告警。

## 待确认及风险

1. 当前改动只在本地重构分支，尚未提交/推送 main。请先验收本地预览；用户确认后统一发布删除与新增记录。
2. 微信正文需在用户正常浏览器/微信中人工打开确认；链接均保持原样。
3. css-what → css-select/SVGO → Astro 仍有 4 项中等级告警。npm 给出的 force 修复会降级 Astro 至 5.x，故未执行。本站静态构建、无用户 SVG 上传功能，仍应跟踪上游修复。
4. 原 contact 旧路由中有“欢迎随时与我建立联系”，当前房间实际显示“欢迎与我建立联系”。依照本次不改文案要求保留房间现状。
5. astro.config.mjs 既有 site=https://mengzhu.site 保留；未调整 Vercel 域名绑定。以后增加 canonical/sitemap 前需确认正式域名。
6. 自动测试覆盖 Chromium 两个尺寸；真实 Safari、iPhone 和用户主观观感需最终预览确认。
7. 当前移动端热区密集等既有体验保持原状，本次未做视觉或交互重新设计。
8. 本地备份含个人材料，仅本机保留，不得加入仓库或公开发布。

## 发布与回退

用户确认后：获取远程 main → 检查无并行冲突 → npm run verify → 将全部新增/修改/删除统一提交 → 正常合并到 main 并推送 → 检查 Vercel 原生部署 Ready。不能强推。

回退可恢复本机完整原始目录，或基于 GitHub 备份分支创建正常回退提交；不修改历史。旧归档不放进新版工程。
