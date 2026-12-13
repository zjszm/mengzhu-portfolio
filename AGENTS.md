# 项目维护规则

- 用中文回复，直接说明结果，不使用“不是……而是……”句式。
- 当前像素书房是唯一正式版本。未经明确要求，保持视觉、文案、动画、功能及交互一致。
- 唯一页面为 src/pages/index.astro；禁止重新引入身份页、旧 Layout、旧导航或旧版归档目录。
- 内容维护 src/data/*.json，位置见 README；组件只渲染数据；不得导入旧 Astro 页面、解析页面 HTML 或用正则提取内容。
- 场景组件在 src/components，交互在 src/scripts/room.js，样式在 src/styles/room.css。菜单文案复用内容标题。
- 只保留有引用的 public 资源及必要许可证；删除前审计引用并保留项目外备份。
- 开始修改前检查工作区及远程 main；不得覆盖用户未提交成果。禁止 git reset --hard、强推或改写历史。
- 修改后 npm run verify；视觉相关改动对照截图，测试手机与桌面。测试结果不得伪称为人工验收。
- 测试使用本地 Chrome 或 CHROME_PATH，生成物 dist/.astro/test-results 不提交。
- 依赖使用锁文件；避免自动升级主版本。安全告警需记录，不使用 audit fix --force 盲目修复。
- 用户明确确认预览并要求发布前，不推送 main、不执行生产部署。所有删除与新增须一起提交。
- 发布用现有 GitHub main → Vercel 原生集成；不创建新项目，不改域名、Token 或部署凭据，不恢复旧 Actions。
- main 如有并行更新，先协调合并并重跑测试。旧版仅保留 Git 历史和备份分支。
- 本地完整备份可能含简历等个人材料，不得上传到 GitHub 或发布目录。
