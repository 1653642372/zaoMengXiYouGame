# 2026-12-29 · CHAR-05 · 小白龙程序化美术/音效

> 任务：CHAR-05 · 状态：**已推送 `origin/main` `3a0570a`**（功能提交 `e01bff5`、文档回填 `3a0570a`；推送后本地与远端一致）
> 关联：[characters.md](../../design/characters.md) 4.3/6.2/6.3、[architecture.md](../../tech/architecture.md) 5.3/5.5、[data-schema.md](../../tech/data-schema.md)、[testing.md](../../tech/testing.md)、[performance.md](../../tech/performance.md)、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- 新增 `js/heroart-bailong.js`（在 `js/actors.js` 之后加载，`index.html` 已接入）：
  - 注册 `Z.HERO_ART.bailong = { draw, portrait, card }`，`Actors.drawPlayer` 按 `heroId` 分派；玄猿/悟空绘制不变。
  - 全套程序化姿态：待机、跑动、起跳/下落、四段游龙四式（白龙出水/逆鳞挑/穿云刺/龙摆尾）、龙吟潮生、游龙步、受击、倒地死亡；支持 `opts.ghost` 残影。
  - 小白龙造型：月白长发、青蓝龙角、额心龙鳞印、青蓝瞳孔、月白长袍 + 银蓝胸甲、深蓝裤/银蓝护胫、青蓝披帛、银蓝长枪（青白叶形枪头 + 月白缨穗）；与玄猿赤金棍法、悟空金红/凤翅翎羽明显区分。
  - 专属枪影：四段/技能使用青蓝/月白水波与枪尖寒光；龙吟潮生额外有潮生水浪与飞沫；不使用 `ctx.filter`、`shadowBlur`、逐帧大渐变/大离屏画布。
  - `drawBailongHead` 同时供 HUD 圆形头像与选人卡使用；`Actors.drawBailongHead` 暴露。
- `js/audio.js`：`play` 的 `swing`/`hit`/`skill`/`dodge`/`dodgePerfect` 增加 `opts.heroId === 'bailong'` 专属分支：
  - 更轻的枪风、湿润命中、潮生水浪/飞沫、游龙步风声、完美闪避清音；`longlinBreak`/`longlinReady`/`wetApply` 已在 CHAR-04 接入。
  - 全部由现有 `_tone/_noise/_pluck` 合成，无音频文件。
- `js/ui.js` 选人卡 canvas 头像自动支持 `HERO_ART.bailong.portrait`（CHAR-03 已实现通用逻辑），本任务补上小白龙头像后三张卡均为程序化头像。
- `tests/heroes.mjs`：新增 CHAR-05 组（第 11 组）——`HERO_ART.bailong.draw/portrait`、`Actors.drawBailongHead`、12 姿态+残影绘制无异常、头像像素非空、小白龙专属/龙鳞/潮湿音效分支；选人 UI 组头像断言扩为玄猿/悟空/小白龙三张 canvas 均非空。
- `tests/perf.mjs`：`D-bailong` 现在使用真实小白龙美术 + 潮湿标记（CHAR-04 时为占位模型）。

## 2. 验证

### 自动化

- `npm run test:heroes`：**11/11 通过**（原 10 组 + CHAR-05 组）。
- `npm run test:all`：**桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1、第一章自动通关 2/2**。
  - 序章自动通关：49.2s、甲、最高连击 27、承伤 10、命中 63、技能 8、拾取 2。
  - 第一章 1-1：30.1s、甲、10 杀、最高连击 9、承伤 54、命中 32、技能 5；1-2：29.1s、乙、1 杀、最高连击 12、承伤 88、命中 34、技能 4。
- `node --check` 全部 js/mjs 通过；无未捕获 console error。

### 性能复测（同机 Chrome headless，默认 balanced，3×10s 中位数）

原始 JSON：`2026-12-29-CHAR-05-bailong-perf.json`（A / D-bailong 3×）。

| 场景 | p50 | p95 | p99 | >50ms 帧 | longtask | 命中 |
| --- | --- | --- | --- | --- | --- | --- |
| A（玄猿命中） | 16.7 | 33.4 | 33.6 | 1 | 0 | 48 |
| D-bailong（真实小白龙美术 + 潮湿标记） | 16.7 | 16.8 | 16.8 | 0 | 0 | 48 |

- **D-bailong p95 16.8ms、>50ms 0、longtask 0、命中 48**；A 本次 p95 33.4ms、>50ms 1，仍未复现 M1 统一组 16.8ms 基线。
- D-bailong 使用真实小白龙程序化美术与潮湿水纹/水滴标记，**未发现小白龙美术引入额外退化**；不据此声明整体性能改善，A 的 33.4ms 继续按残余风险记录，QLT-02 再做三角色统一验收。
- 未新增 `ctx.filter`/`shadowBlur`/逐帧大渐变。

### 视觉证据（1440×900，Chrome headless）

- `2026-12-29-CHAR-05-bailong-heroes.png`：选人屏三卡；玄猿/悟空/小白龙均显示程序化圆形头像。
- `2026-12-29-CHAR-05-bailong-battle.png`：小白龙战斗待机；HUD 小白龙头像/名称、龙鳞护盾、月白长发/龙角/青蓝长枪/披帛。
- `2026-12-29-CHAR-05-bailong-skill.png`：龙吟潮生命中 0 防目标，本次伤害 **40**、青蓝潮生水浪/飞沫、目标潮湿水纹/水滴。
- `2026-12-29-CHAR-05-bailong-dodge.png`：游龙步拖出 3 道小白龙残影（龙角/长发/长枪/披帛保留）。
- 无 console error；人工音频听感验收未做。

## 3. 边界与残余

- **已按用户指令推送 GitHub**：`git push origin main` 将 `9146dae..3a0570a`（CHAR-05 功能 `e01bff5` 与回填 `3a0570a`）推送到 `origin/main`；未强推，推送后本地与远端一致；随后状态回填提交亦已推送。
- 三英雄专属程序化美术/音效已全部接入（玄猿原绘制 + 悟空 + 小白龙）；剩余 M3 工作为 **QLT-02 三角色回归/移动端/性能/试玩**。
- 多轮剧情对话 UI/结构仍未实现；人工长时试玩/真机触控与音频听感未做。
- 性能：D-bailong 16.8ms 但 A 33.4ms，整体未复现 M1 16.8ms 统一基线；残余风险保留，QLT-02 统一验收。
- 未改动任何战斗数值/时序/存档 schema。

## 4. 下一步

**QLT-02 三角色回归/移动端/性能/试玩**：三角色各通关一次、手机/焦点、性能复测、试玩记录与验收归档。
