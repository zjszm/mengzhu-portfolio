# 嗨，欢迎来到我的小空间

唯一正式版本为像素书房。Astro 静态构建，所有内容在房间内通过物品与人物交互打开。当前没有独立作品页或旧版身份页。

## 工程结构

```text
src/
  pages/index.astro          # 唯一入口，仅组装页面
  components/
    RoomScene.astro          # 房间、热区、入场动画结构
    DialogShell.astro        # 共享弹窗外壳
    MenuTemplates.astro      # 菜单，标题从内容数据自动读取
    ResumeTemplates.astro   # 工作、学习、技能
    ProjectTemplates.astro  # 项目与研究
    ArtTemplates.astro      # 艺术画廊
    PersonalTemplates.astro # 个人介绍、物品、对话、地图与公众号
  data/                     # 只存内容，不存旧版 HTML
  scripts/room.js            # 点击、返回、键盘、夜晚、对话
  styles/room.css            # 字体、场景、弹窗、响应式、动画
public/
  pixel-study/              # 场景/人物/地图/像素字体及 OFL 许可
  art/                      # 正在展示的作品
  education/                # 正在展示的毕业证与 ESG 证书
  column.png                # 公众号封面
scripts/clean.mjs            # 仅清理 dist 与 .astro
tests/regression.mjs         # 真实浏览器回归
docs/refactor-report.md      # 重构审计与验收说明
```

## 修改内容的位置

| 内容 | 文件 |
| --- | --- |
| 首页标题、图片说明、11 个物品热区 | src/data/room.json |
| 自我介绍、邮箱、公众号、足迹提示 | src/data/profile.json |
| 实习、学习、技能、证书 | src/data/resume.json |
| 两个项目案例、五篇研究手记 | src/data/projects.json |
| 五组艺术作品、图片、社团外链 | src/data/artworks.json |
| 小说、城市摆件、茶、读听玩短介绍 | src/data/objects.json |
| 沙发的五组问答 | src/data/dialogues.json |
| 菜单层次与通用按钮文案 | src/data/navigation.json |

菜单 option.target 必须对应模板 id 或内容 slug；菜单标题直接复用目标内容标题。不要复制文案到组件或脚本。图片路径以 /art/、/education/ 或 /pixel-study/ 开头；不要放本机绝对路径。新增图片必须同步数据引用，保留字体许可证。

## 开发与验证

Node.js 22.12+；安装本机 Chrome，或设置 CHROME_PATH 为 Chromium 可执行文件路径。

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run verify
npm run preview -- --host 127.0.0.1
```

verify 清理生成物、完整构建并运行 1440×1000 与 390×844 浏览器测试。测试包括 38 个内容模板、所有菜单路径、内容图片、台灯、对话、返回、Escape 和方向键。截图在 test-results/，不提交到 Git。

对比重构前版本时：
```sh
BASELINE_DIR="/绝对路径/baseline-dist" npm test
```
额外验证文案、图片/链接列表，以及首页和九类弹窗逐像素一致。原始构建只保存在项目外的本地备份中。

## Git 与发布

仓库： https://github.com/zjszm/mengzhu-portfolio

- main 为唯一正式分支；日常改动在独立分支完成。
- 开工先检查 git status，保留未提交成果；提交 package-lock.json。
- 未经用户明确发布确认，不推送 main，不运行生产部署命令。
- 用户预览确认后检查差异，统一提交新增/修改/删除，再以正常 merge/fast-forward 更新 main 并推送；禁止强推或改写历史。
- main 推送后由现有 Vercel Git 集成自动构建部署，检查最新部署 Ready 与线上访问。
- 不恢复旧 Actions 部署工作流，不重复创建 Vercel 项目，不改 Token、仓库或域名绑定。
- 旧版只保留 Git 历史及 backup/pre-pixel-refactor-20261213 分支；不得复制回 src/public。
- 首次发布前如远程 main 有新提交，先获取并解决差异，再重跑验证。
- 本地 .vercel/project.json 仅保留已有项目关联，禁止提交；不保存凭据。

astro.config.mjs 中既有 site 值暂保留，避免擅自改变站点设置；域名与 HTTPS 仍由现有 Vercel 项目管理。

## 已知限制

见 docs/refactor-report.md。微信外链可能要求验证，自动请求成功不代表文章正文一定可见。当前交互和移动端布局按原版保留，视觉改进应单独立项。
