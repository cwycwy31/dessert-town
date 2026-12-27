# 甜点小镇 · 伙伴合击

[开始试玩](https://cwycwy31.github.io/dessert-town/) · 手机和电脑浏览器均可直接游玩，无需登录。

![选关地图、三消棋盘和甜品店](preview.png)

## 玩法

滑动相邻的甜点，或依次点选两颗进行交换。无效交换会回弹，不消耗步数。四连生成条纹糖，五连生成彩虹球，T 形和 L 形生成爆浆蛋糕，正方形生成甜心蝴蝶。相邻的特殊糖还可以组合使用。

每种颜色攒满 12 颗后，伙伴会等棋子落稳再出招。点棋盘下方的蓄力条可以查看技能。每次操作每色最多释放一次，额外蓄力会保留在本局中。

| 口味 | 技能 |
| --- | --- |
| 草莓 | 炸开 3×3 区域 |
| 柠檬 | 横扫一整行 |
| 薄荷 | 清除一整列 |
| 蓝莓 | 冻结并消除一种颜色 |

主线共 6 个街区、60 关。通关得到星星和食材，在小镇开店、做甜点、交付订单。还可以参加每日冲刺、每日挑战和无限烘焙。

进度保存在当前浏览器。更换浏览器、网址或设备前，可以通过首页设置导出存档，再在新位置导入。

## 本地运行

克隆仓库后，可直接打开 `docs/index.html`。如需打包或运行测试，建议使用 Node.js 22.12 或更高的 LTS 版本，以及已安装的 Chrome。

```sh
npm install
npm run build
npm run test:web
```

- `npm run build` 先生成可单独打开的 `work/play/index.html`，再生成 `docs/` 下的轻量网页版。首屏内嵌棋子和主要画面，音乐、地图和图鉴按需加载。
- `npm run test:web` 检查网页版的蓄力、技能、连击、触控布局和结算。运行 `npm test` 检查离线版和完整玩法。
- `npm run simulate` 使用 24 个随机种子逐关模拟，结果保存在 `work/qa/levels.json`。
- 浏览器测试默认使用 Windows 的标准 Chrome 路径。其他环境请将 `CHROME` 环境变量设为浏览器可执行文件的完整路径。

## 代码与发布

| 文件 | 用途 |
| --- | --- |
| `work/oven.js`、`work/levels.js` | 棋盘逻辑与关卡配置 |
| `work/boosts.js`、`work/meter.js` | 伙伴技能、蓄力和表情 |
| `work/connect.js`、`work/effects.js`、`work/impact.js` | 交互、动画和音效 |
| `work/pantry.js`、`work/backup.js` | 进度、奖励、存档导入导出 |
| `work/build.js`、`work/web-build.js` | 离线打包与网页资源优化 |

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。修改源码后运行构建与测试，将更新后的 `docs/` 随源码一起提交。
