# 甜点小镇 · V3.0 自由建设原型

[试玩独立预览版](https://cwycwy31.github.io/dessert-town/v3.html?v=ef454e7) · [阶段报告](V3-PHASE1.md) · [原版入口](https://cwycwy31.github.io/dessert-town/)

![手机视口实际运行的小镇、可放置与碰撞预览](preview.png)

## 移动和建造

单指拖地图，双指缩放。桌面用滚轮。点「小镇」回到草莓小屋。轻点店铺或农田可经营，长按约 0.4 秒进入移动模式。

点「建造」并左右滑动选物件。点选或向上拖出，拖动物件或轻点空地选择位置。绿色可放置，红色会显示具体原因。点「确认」才保存和扣除开店成本，点「取消」放弃本次移动。长按树木、花坛、围栏或道路控制点可收回。路网会绕开占地，自动连回桥头。河道和桥梁固定。

预览版首次从同一浏览器、同一站点的旧存档读取进度，后续独立存储。换浏览器、换域名或从离线版迁移时，请在设置中导出并恢复存档。两版之间没有自动同步。

## 第一炉纸杯糕

启动后自动进入小镇。点河边的田种下草莓，成熟后再点一次收获草莓和饼干粉。点木屋，烘焙一份纸杯糕。顾客会沿路走来，买走甜点，金币直接进钱包。设置里能查账，底部仓库显示食材。

第一份通常能卖 10 金。挑战三消收集 13 颗草莓，拿星星和紫莓糖。回镇花 10 金、1 星、1 颗紫莓糖升级小屋。新店可以一次排四份甜点，每份多赚 4 金。继续经营还能改良农田和开设其他店铺。

## 生产和销售

- 一块田可以轮种四种作物，每次还会收获饼干粉。紫莓糖从关卡获得。普通纸杯糕可以一直靠农田生产。
- 排入烤箱时扣除原料，出炉自动上架。批量烘焙会按烤位、货架和原料数量限制份数。换招牌保留旧库存，顾客优先买招牌。
- 亲民价来客快，精品价单笔收入高。添置桌椅可以缩短来客间隔。关闭游戏后农田和烤箱继续计时，回到小镇才有顾客进店。
- 底栏的三消入口展示当前关卡和奖励。设置中可选关、进入原有挑战，或开关配乐、操作音效、震动和减少动态效果。
- 存档保存在当前设备的浏览器里。换设备或更换试玩网址前，在设置中导出存档，再到新设备恢复。支持 v3、v4 和 v5。

## 玩法

滑动相邻的甜点，或依次点选两颗进行交换。无效交换会回弹，不消耗步数。四连生成条纹糖，五连生成彩虹球，T 形和 L 形生成爆浆蛋糕，正方形生成甜心蝴蝶。相邻的特殊糖还可以组合使用。

伙伴会随连击做表情，不会自动清除甜点。顶部的星级条随着有效操作缩短。点星星可查看当前关卡的步数要求。

完成目标至少得一星，通关时保留初始步数的 12% 得二星、32% 得三星，所需步数向上取整。以第一关的 16 步为例，剩 6 步或以上得三星，剩 2 至 5 步得二星。重玩只补发星级差额。

主线共 6 个街区、60 关，点星星查看本关历史最佳。图鉴里能看到配方、解锁条件和顾客故事。活动关卡不消耗或发放建设星星。

## 本地运行

克隆仓库后，可直接打开 `docs/index.html`。如需打包或运行测试，建议使用 Node.js 22.12 或更高的 LTS 版本，以及已安装的 Chrome。

```sh
npm install
npm run build
npm run test:web
```

- `npm run build` 先生成可单独打开的 `work/play/index.html`，再生成 `docs/` 下的轻量网页版。首屏内嵌棋子和主要画面，音乐、地图和图鉴按需加载。
- `npm run test:web` 检查网页版的首页、店铺、农园、存档、星级、接客、连击、触控布局和结算。运行 `npm test` 检查离线版和完整玩法。
- `npm run simulate` 使用 24 个随机种子逐关模拟，结果保存在 `work/qa/levels.json`。
- 浏览器测试默认使用 Windows 的标准 Chrome 路径。其他环境请将 `CHROME` 环境变量设为浏览器可执行文件的完整路径。

## 代码与发布

| 文件 | 用途 |
| --- | --- |
| `work/oven.js`、`work/levels.js` | 棋盘逻辑与关卡配置 |
| `work/welcome.js`、`work/welcome.css` | 游戏首页、关卡目标和星级进度 |
| `work/service.js` | 按道路移动、到店入账和中断恢复 |
| `work/meter.js` | 伙伴表情和连击反馈 |
| `work/progression-test.js` | 星级阈值、道具与接客回归测试 |
| `work/connect.js`、`work/effects.js`、`work/impact.js` | 交互、动画和音效 |
| `work/pantry.js`、`work/backup.js` | 进度、奖励、存档导入导出 |
| `work/business.js`、`work/management.js` | 店铺经营、农园、定价、账本 |
| `work/island.js`、`work/isodraw.js` | 网格、占地、道路寻路、深度排序及拾取 |
| `work/miniatures.js`、`work/miniatures.json` | 原创模型和预渲染产物。模型改动后运行 `node work/miniatures.js` 再打包 |
| `work/landscape.js`、`work/village-art.js` | 画布地形、河面、铺路与店铺预览 |
| `work/island-test.js`、`work/island-touch.js` | 网格测试与 Chrome 触控回归 |
| `work/district.js`、`work/district.css` | 小镇镜头、地图交互、店铺和顾客 |
| `work/soundscape.js`、`work/terrace.mp3`、`work/counter.wav` | 小镇配乐、经营音效与场景切换 |
| `work/arrival-test.js` | 首页、返回路径、自动播放限制与静音设置回归测试 |
| `work/apprentice.js`、`work/coach.js`、`work/coach.css` | 由实际生产和建造状态驱动的引导 |
| `work/apprentice-test.js` | 三种得星路径下的经济循环测试 |
| `work/build.js`、`work/web-build.js` | 离线打包与网页资源优化 |

独立预览使用 GitHub Pages 上的 `/dessert-town/v3.html`。此分支的 `docs/index.html` 对应该预览文件。正式版首页仍由 `main` 管理。
