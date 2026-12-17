# 经营工作台 · OPS·DESK

一个「资产型」个人网站：聚焦零售行业，把 flomo / Obsidian 里的思考，整理成
观察 → 判断 → 方案 → 行动 的原子卡片，公开成一张不断升值的个人名片。

设计方向：**经营仪表盘**——石墨黑 × 信号橙，网格、等宽数据标签、直角面板。

- 线上地址：https://789561223355.github.io/ops-desk/
- 仓库：https://github.com/789561223355/ops-desk
- 生活的一面：[一根茜草](https://789561223355.github.io/silver-spark/)

## 目录结构

```
index.html        首页（名片 + 指标 + 精选卡片 + 本周整理 + 运行模式 + 订阅与社群）
cards.html        索引卡（分类 / 类型 / 标签 / 关键词过滤）
map.html          知识地图（树形结构 + 节点详情 + 关联卡片）
css/style.css     全部样式（设计令牌在 :root 里）
js/data.js        ★ 内容都在这里：SITE / CARD_TYPES / CARDS / MAP
js/main.js        共享脚本：时钟、跑马灯、卡片渲染、首页数据填充
js/cards.js       索引卡页交互
js/map.js         知识地图页交互
assets/favicon.svg
preview/          无头浏览器截图（自检用，可删除）
```

## 改内容（不需要懂代码）

打开 `js/data.js`：

1. **名片与站点信息** → 改 `SITE`：姓名、头衔、城市、邮箱、微信、`wechatGroup`（社群/读者群占位）、跑马灯词条。
2. **加一张卡** → 往 `CARDS` 里复制一段，改 `title / body / tags / date / week / type / node`。
   - `type` 四选一：`obs`（观察）、`judge`（判断）、`plan`（方案）、`act`（行动）。
   - `node` 填知识地图里某个节点的 `id`，卡片会自动挂到地图上。
   - `featured: true` 的卡片会出现在首页「精选读数」。
3. **改地图** → 改 `MAP.roots` 的树；给节点加 `cards: ["C-001"]` 即挂卡。
4. **社群与订阅** → 首页「订阅与社群」区域的两个面板：
   - 「邮件订阅」按钮自动用 `SITE.identity.email` 生成 `mailto:` 链接（邮件订阅，不需要后端）；
   - 微信 / 读者群 / 邮箱从 `SITE.identity` 的 `wechat / wechatGroup / email` 读取；
   - 文案在 `index.html` 的「订阅与社群」区块改；读者群开通后把 `wechatGroup` 换成真实入口。
5. **标签过滤** → 索引卡页的标签筛选自动从所有卡片的 `tags` 生成，不用手动维护。

站名「经营工作台」出现在三个 html 文件的 `<title>`、页头和页脚，改品牌时全局替换即可；
首页大标题与导语在 `index.html` 的 hero 区域。
字体用的是系统中文栈 + JetBrains Mono（jsdelivr CDN，仅拉丁字符，离线时自动降级）。

## 本地预览

纯静态、零构建，直接双击 `index.html` 就能看；也可以用本地服务器：

```
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

## 部署到 GitHub Pages

1. 新建仓库，把整个文件夹推上去（不要只传部分文件）。
2. 仓库 → Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`，保存。
3. 等 1–2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。
4. 以后每次 `git push` 自动更新；自定义域名在 Pages 设置里绑定。

## 内容工作流（建议）

- 手机 flomo 随手记 → AI 原子化 + 打标签 → 每周整理时挑 1–3 张成熟的卡，
  复制进 `CARDS`，把「下一步」写成一张 `act` 卡 → push 上线。
- 业务通透类内容建议脱敏成方法论/框架，敏感经营数据不要进公开站。

## 待替换的占位内容

- `js/data.js` 中 `SITE.identity` 的全部字段（含 `wechatGroup` 社群占位）
- 页脚「你的名字」
- 首页「订阅与社群」的文案、社群规则说明（在 `index.html`）
- 指标区「覆盖重点客户 10 家」「系统持续运行 12 周」为静态占位（在 `js/main.js` 的 renderMetrics 里）
- 卡片内容为示例，替换成你自己的真实判断后，资产才开始积累

## 许可

示例卡片文本与代码由本项目原创（可自由修改）。JetBrains Mono 字体以 SIL OFL
许可通过 jsdelivr CDN 引入。
