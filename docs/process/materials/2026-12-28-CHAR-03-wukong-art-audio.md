# 2026-12-28 · CHAR-03 · 孙悟空程序化美术/音效

> 任务：CHAR-03 · 状态：**已推送 `origin/main` `8879780`**（功能提交 `cdfa9fb`、文档回填 `8879780`；推送后本地与远端一致）
> 关联：[characters.md](../../design/characters.md) 4.2/6.2/6.3、[architecture.md](../../tech/architecture.md) 5.3/5.5、[data-schema.md](../../tech/data-schema.md)、[testing.md](../../tech/testing.md)、[performance.md](../../tech/performance.md)、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- 新增 `js/heroart-wukong.js`（在 `js/actors.js` 之后加载，`index.html` 已接入）：
  - 注册 `Z.HERO_ART.wukong = { draw, portrait, card }`，`Actors.drawPlayer` 按 `heroId` 分派；玄猿绘制保留在 `actors.js` 不变。
  - 全套程序化姿态：待机呼吸、跑动、起跳/下落、四段普攻（横扫千军/一柱擎天/捣海翻江/定海神针）、技能千钧一棒、闪避、受击、倒地死亡；支持 `opts.ghost` 残影（由 `fx.afterimage` 快照 `heroId` 驱动）。
  - 悟空造型：金毛桃心脸谱、金箍+红宝石、凤翅翎羽、米白/金色锁子甲、红披巾、赤红裤金护胫；武器为朱红棒身、两端金箍云纹的**如意金箍棒**，与玄猿木棍区分。
  - 专属棍影：四段/技能使用金白主色+朱红外缘；技能额外有千钧下砸金白光柱与金色流火；不使用 `ctx.filter`、`shadowBlur`、逐帧大渐变/大离屏画布。
  - `drawWukongHead` 同时供 HUD 圆形头像与选人卡使用；`Actors.drawWukongHead` 暴露。
- `js/ui.js` + `css/game.css`：选人卡在 `HERO_ART[heroId].portrait` 存在时改用 84×84 canvas 绘制头像（当前玄猿/悟空），无头像的小白龙保留「白」字印章；`_paintHeroPortraits` 负责绘制。
- `js/audio.js`：`play` 支持 `opts.heroId`，新增悟空专属合成音效分支：
  - `swing`（更重的棍击，随段数变化）、`hit`（额外低频棍击落点）、`skill`（蓄势+下砸+低频落点）、`dodge`（筋斗风声）、`dodgePerfect`（金铃清音）。
  - 新增 `doushiUp`（叠层提示）与 `doushiConsume`（技能清层提示）；由 `js/heroes/wukong.js` 在获得/消耗斗势时触发。
  - 全部由现有 `_tone/_noise/_pluck` 合成，无音频文件。
- `js/player.js`、`js/game.js`：攻击/闪避/跳跃/落地/技能/完美闪避/命中调用音频时透传 `heroId`；不改任何数值/时序。
- `tests/heroes.mjs`：新增 CHAR-03 组（第 8 组）——`HERO_ART.wukong.draw/portrait`、`Actors.drawWukongHead`、12 种姿态+残影绘制无异常、头像像素非空、悟空专属音效与斗势提示音触发；选人 UI 组增加玄猿/悟空 canvas 头像非空断言。
- `tests/perf.mjs`：新增 `D-wukong` 场景（`setHero('wukong')` + A 命中夹具），用于衡量悟空专属美术在命中密集场景的帧预算；`ALL_SCENARIOS` 追加。

## 2. 验证

### 自动化

- `npm run test:heroes`：**8/8 通过**（原 7 组 + CHAR-03 组）。
- `npm run test:all`：**桌面 19/19、内容 7/7、进度 11/11、角色 8/8、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1、第一章自动通关 2/2**。
  - 序章自动通关：50.0s、甲、最高连击 34、承伤 10、命中 64、技能 8、拾取 1。
  - 第一章 1-1：32.9s、甲、10 杀、最高连击 9、承伤 63、命中 35、技能 5；1-2：27.0s、乙、1 杀、最高连击 13、承伤 88、命中 32、技能 4。
- `node --check` 全部 js/mjs 通过；无未捕获 console error。

### 性能复测（同机 Chrome headless，默认 balanced，3×10s 中位数）

原始 JSON：

- `2026-12-28-CHAR-03-wukong-perf.json`（A/B/D-wukong 3×）
- `2026-12-28-CHAR-03-wukong-perf-retest.json`（A/D-wukong 3× 同窗口复测）

| 场景 | p50 | p95 | p99 | >50ms 帧 | longtask | 命中 |
| --- | --- | --- | --- | --- | --- | --- |
| 首轮 A（玄猿命中） | 33.4 | 50.2 | 51.32 | 44 | 0 | 46 |
| 首轮 B（Boss） | 33.4 | 50.2 | 72.11 | 43 | 3 | 21 |
| 首轮 D-wukong（悟空命中） | 16.7 | 33.5 | 33.8 | 1 | 0 | 52 |
| 复测 A（同窗口） | 33.2 | 50.0 | 50.26 | 15 | 0 | 48 |
| 复测 D-wukong（同窗口） | 16.7 | 33.4 | 50.02 | 5 | 0 | 52 |

- **未复现 M1 的 p95 16.8ms 基线**；A/B 当前机器仍处于 50ms 档，属于已记录残余风险。
- `D-wukong` 两轮 p95 33.5/33.4ms、>50ms 1/5、longtask 0、命中 52；在本次同窗口对比中不差于 A（A p95 50.0），**未发现悟空美术引入额外退化**；不据此声明整体性能改善，也不替代 QLT-02 的三角色验收。
- `D-wukong` 使用与 A 相同的命中夹具，仅把角色设为 `wukong`；`tests/perf.mjs` 仍不进入 `test:all`。

### 视觉证据（1440×900，Chrome headless）

- `2026-12-28-CHAR-03-wukong-heroes.png`：选人屏三卡；玄猿/悟空显示程序化圆形头像，悟空卡可辨金箍/翎羽。
- `2026-12-28-CHAR-03-wukong-battle.png`：孙悟空战斗待机；HUD 悟空头像、名称「孙悟空」、金箍/红披巾/凤翅翎羽/如意金箍棒，斗势 3 pips。
- `2026-12-28-CHAR-03-wukong-skill.png`：3 层千钧一棒命中 4 防目标，81 飘字，金白下砸光柱+朱红外弧，技能冷却 6.0s，pips 清空。
- `2026-12-28-CHAR-03-wukong-dodge.png`：筋斗步拖出 3 道悟空残影，可见金箍/红披巾/翎羽/金箍棒随残影保留。
- 无 `ctx.filter`/`shadowBlur` 新热路径；视觉截图未做人工音频听感验收。

## 3. 边界与残余

- **已按用户指令推送 GitHub**：`git push origin main` 将 `f2bae7f..8879780`（CHAR-03 功能 `cdfa9fb` 与回填 `8879780`）推送到 `origin/main`；未强推，推送后本地与远端一致；随后状态回填提交亦已推送。
- 小白龙潮湿/龙鳞与专属美术/音效仍待 CHAR-04/05；当前小白龙仍回退玄猿绘制/占位头像，选人卡保留「白」字印章。
- 多轮剧情对话 UI/结构仍未实现；人工长时试玩/真机触控与音频听感未做。
- 性能：D-wukong 数据表明本次悟空美术没有相对 A 的明显退化，但 A/B 仍未回到 M1 基线；该风险继续保留，QLT-02 再统一验收。
- 未改动任何战斗数值/时序/存档 schema；`heroId` 音频透传为可选参数，旧调用保持默认音色。

## 4. 下一步

**CHAR-04 小白龙战斗实现（潮湿/龙鳞）**：随后 CHAR-05 小白龙美术/音效、QLT-02 三角色回归/性能/试玩。
