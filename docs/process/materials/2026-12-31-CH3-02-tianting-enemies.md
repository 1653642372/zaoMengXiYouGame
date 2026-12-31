# 2026-12-31 · CH3-02 · 第三章天庭：南天兵/御剑仙官/金甲天将正式 AI、预警、弹道与专属美术

> 任务：CH3-02 南天兵/御剑仙官/金甲天将 · 状态：**done，已推送 `origin/main` `af87d84`（代码/测试 `e0164ca` + 文档/材料 `af87d84`）**
> 关联：[status.md](../../plans/status.md)、[v1.0-master-plan.md](../../plans/v1.0-master-plan.md)、[chapters.md](../../design/chapters.md) 第 6 节、[data-schema.md](../../tech/data-schema.md)、[testing.md](../../tech/testing.md)、[development-log.md](../development-log.md)

## 1. 本轮范围与改动

- 新增 `js/chapters/tianting.js`（`index.html` 在 `chapters/xianyue.js` 后加载）：
  - **南天兵 `NantianBingEnemy`**：`银枪突刺` 0.50s 蓄力 → 前方直线 180×50、17 伤害、击退 300、挑飞 100 → 收招 0.4s、冷却 0.9s；细长虚线矩形预警 + 专属银蓝甲/红缨盔/银枪程序化美术。
  - **御剑仙官 `YujianXianguanEnemy`**：`双剑逐风` 0.58s 蓄力后连发两把飞剑、间隔 0.16s；每把 460 速/12 半径/10 伤害/穿透场景但同目标只结算一次（`onceOnly`）；出招时按玩家当前 `vx/vy × 0.18s` 外推落点；0.5s 收招、冷却 1.35s；双虚线预判 + 落点圈预警 + 青白道袍/双剑程序化美术。
  - **金甲天将 `JinjiaTianjiangEnemy`**（精英/护甲/破势 120）：`戟扫` 0.60s 蓄力，前方扇形半径 190/半角 0.72、24 伤害/击退 360/挑飞 200；`震岳踏` 0.80s 蓄力，落点圈半径 190（圆心前方 80）、28 伤害/击退 520/挑飞 360；收招 0.55s、冷却 1.2s；破势打满硬直 1.15s、承伤 +15%；专属金甲/红披风/长戟美术与扇形/落点圈预警。
- 新增弹道种类 `flyingSword`：`js/game.js` 增加飞剑尾迹/落地/命中粒子颜色；`js/renderer.js` 增加金柄青白剑身绘制（纯扁平填充，无逐帧 filter/shadowBlur/渐变）；`spawnEnemyProjectile` 通用字段不变。
- `js/content/enemies.js`：`nantian_bing`/`yujian_xianguan`/`jinjia_tianjiang` 的 `classId/artId` 去占位改为自身 id；`wanglingguan` 仍暂映射 `chiyan`（CH3-03 正式化）。
- `tests/chapters.mjs`：新增 5 组（CH3-02 注册/美术、南天兵、御剑仙官、金甲天将两招式与范围、金甲天将破势硬直），`test:chapters` 18→23。
- `tests/content.mjs`/`tests/worldmap.mjs`：CH3 三敌人去占位断言；3-1 首波改为断言专属 `NantianBingEnemy`。
- 未改内容数值/章节波次/存档 schema；未新增运行时依赖。

## 2. 行为口径（与设计 6.1 对应）

| 敌人 | 招式 | 时序 | 判定/伤害 | 收招/冷却 | 预警 |
| --- | --- | --- | --- | --- | --- |
| 南天兵 | 银枪突刺 | 0.50s 蓄力 | 前方直线 180×50；17 伤害/击退 300/挑飞 100 | 0.40s / 0.90s | 细长虚线矩形 + 箭头 |
| 御剑仙官 | 双剑逐风 | 0.58s 蓄力；两把间隔 0.16s | `flyingSword` 460 速/12 半径/10 伤害；同目标一次；0.18s 预判 | 0.50s / 1.35s | 双虚线预判 + 落点圈 |
| 金甲天将 | 戟扫 | 0.60s 蓄力 | 扇形 190 / 0.72；24 伤害/击退 360/挑飞 200 | 0.55s / 1.20s | 扇形楔形 |
| 金甲天将 | 震岳踏 | 0.80s 蓄力 | 落点圈 190（前 80）；28 伤害/击退 520/挑飞 360 | 0.55s / 1.20s | 落点圈 |
| 金甲天将 | 破势 | 120 打满 | 硬直 1.15s，承伤 +15%（20×1.15−7=16） | — | 精英血条/破势条 + 破绽字样 |

## 3. 验证记录

| 命令 | 结果 |
| --- | --- |
| `npm run test:chapters` | **23 / 23 通过**（新增 CH3-02 五组） |
| `npm run test:content` | **7 / 7 通过**（CH3-02 去占位断言） |
| `npm run test:worldmap` | **10 / 10 通过**（3-1 首波断言 `NantianBingEnemy`） |
| `npm run test:all` | **通过**：桌面 19/19、内容 7/7、进度 11/11、剧情 14/14、角色 11/11、章节 23/23、大地图 10/10、手机 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2、第二章移动 1/1、第二章自动通关 3/3（19/7/11/14/11/23/10/6/1/3/2/1/3） |

- 原始输出：`docs/process/materials/2026-12-31-CH3-02-test-output.txt`（同目录）。
- `node --check`：`js/chapters/tianting.js`、`js/game.js`、`js/renderer.js`、`js/content/enemies.js`、`tests/chapters.mjs`、`tests/content.mjs`、`tests/worldmap.mjs` 全通过。
- 本轮未重跑 `test:perf`（按章节流程留 CH3-05 统一性能验收；新美术为扁平绘制，无逐帧 filter/shadowBlur/渐变）；人工音频听感未做。

## 4. 截图与复现

- `2026-12-31-CH3-02-3-1-enemies.png`：3-1 场景中三敌同屏（南天兵突刺/御剑仙官双剑悬空/金甲天将精英破势条与长戟），可见飞剑弹道与预警线；背景仍为占位落霞谷（CH3-04 正式化）。
- `2026-12-31-CH3-02-3-2-wave1.png`：3-2 通明殿实际第一波（2 南天兵 + 1 御剑仙官），横幅/关卡名读取第三章数据。
- 复现：清档后写入 `0-1`、`1-1`、`1-2`、`2-1`、`2-2`、`2-3`、`3-1` 首通，刷新进入 3-2；或运行 `npm run test:chapters` 查看 CH3-02 五组断言。

## 5. 边界与下一步

- **已完成**：南天兵/御剑仙官/金甲天将正式 AI、预警、飞剑弹道与专属程序化美术；三敌人已去占位。
- **未完成**：王灵官仍是 `ChiyanBoss` 占位（招式不是正式王灵官 AI，CH3-03）；`tianting` 主题背景/配乐仍回退序章（CH3-04）；第三章自动通关/手机/统一性能/试玩（CH3-05）。
- **下一步**：**CH3-03 王灵官三阶段 Boss**（金鞭横扫/劈落、镇殿符雷、三目神光、掌心雷、风火轮冲撞、天雷连落、金鞭三连；60%/30% 转场与专属美术/预警）。
- 提交/推送状态见 status 看板与最新日志。
