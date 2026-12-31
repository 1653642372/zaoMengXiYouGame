# 2026-12-29 · CHAR-04 · 小白龙战斗实现：潮湿与龙鳞

> 任务：CHAR-04 · 状态：**已推送 `origin/main` `9146dae`**（功能提交 `30b5e7f`、文档回填 `9146dae`；推送后本地与远端一致）
> 关联：[characters.md](../../design/characters.md) 4.3/5/6.4、[architecture.md](../../tech/architecture.md) 5.3/5.5、[data-schema.md](../../tech/data-schema.md)、[testing.md](../../tech/testing.md)、[performance.md](../../tech/performance.md)、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- 新增 `js/heroes/bailong.js` 注册 `Z.HERO_HOOKS.bailong`：
  - `reset`：每场战斗 `shield=1`、`shieldRecharge=0`。
  - `afterHitLanded`：技能命中并完成伤害结算后，对存活目标写入 `wetTime = max(wetTime, 4.0)`（Boss 转场无敌/闪避等未命中目标不会进入该回调）；本次技能伤害不吃自己施加的潮湿。
  - `beforeTakeHit`：受击顺序在死亡/无敌之后、扣血之前；有龙鳞时完全格挡，`shield=0`、`shieldRecharge=18`，返回 `{blocked:true, invuln:0.35}`；不进入 hurt、不写承伤、不打断当前动作；播放 `龙鳞` 飘字、青色环/粒子与 `longlinBreak` 音效。
  - `update`：无盾时递减 18 秒充能，归零恢复 1 层并播放 `longlinReady`；有盾时不累计冷却；`Player.update` 只在非顿帧/非暂停时调用，因此暂停与顿帧冻结充能。
- `js/enemies.js`：
  - `Enemy` 初始化 `wetTime=0`；`_tick` 中递减（随顿帧/暂停暂停）；新增 `moveSpeed` getter：潮湿时 `speed × 0.8`，只替换移动/追击速度，不改攻击动作时序。
  - 小妖/精英的追击、后退、巡逻速度改用 `moveSpeed`；巨灵神/赤魇的追击速度同步改用 `moveSpeed`；花果山石甲猴/灵桃精/巨灵神追击也使用 `moveSpeed`。
  - `Enemy.takeHit` 已有统一公式 `(hit.damage + hit.flat) × breakMul × wetMul × hit.extraMul − defense`，其中 `wetMul = wetTime>0 ? 1.08 : 1`（CHAR-02 预留，本次正式启用）。
- `js/game.js`：`playerMeleeHit` 生成的 `hit` 增 `applyStatus`（来自技能定义 `applyStatus:'wet'`），由小白龙钩子消费。
- `js/renderer.js`：新增 `_drawWetStatus`——潮湿目标脚下低频青色水纹 + 头顶 3 个小水滴；仅少量椭圆/贝塞尔形状，无逐帧渐变/滤镜/`shadowBlur`。
- `js/audio.js`：新增 `longlinBreak`、`longlinReady`、`wetApply` 合成音效（现有 `_tone/_noise/_pluck`，无音频文件）。
- `index.html`：在 `js/heroes/wukong.js` 后加载 `js/heroes/bailong.js`。
- `tests/heroes.mjs`：新增 CHAR-04 两组（第 9/10 组），覆盖 C-BL-01~03 与潮湿/龙鳞边界。
- `tests/perf.mjs`：新增 `D-bailong` 场景（`setHero('bailong')` + A 夹具 + 目标 `wetTime=999` 以绘制潮湿标记）。

## 2. 验证

### 自动化

- `npm run test:heroes`：**10/10 通过**（原 8 组 + CHAR-04 2 组）。
  - C-BL-01：四段对 1 防 = **17/20/26/42**；技能耗 32 灵、冷却 7 秒。
  - C-BL-02：技能本次伤害 **40**（不吃自己施加的潮湿），命中后目标 `wetTime=4`；后续普攻 1 段 18 → **19**；潮湿目标 `moveSpeed = speed × 0.8`；技能再次命中刷新为 4 秒；`_tick(3.9)` 后剩 0.1 秒、再 0.2 秒归零并恢复原移速；无敌目标 `invuln=1` 不被挂潮湿；潮湿标记绘制无异常。
  - C-BL-03：开局 1 层盾；首击 `blocked`、HP 不变、无 hurt、无承伤、`invuln>=0.35`、`shield=0/recharge=18`；0.35 秒内第二击 `avoid`；无敌结束后第三击正常扣血并写承伤；龙鳞挡住致命伤（HP 保持 1）；17.9 秒仍未充好、18.1 秒恢复；有盾时不累计冷却；一场战斗可二次破盾并重新充能；闪避无敌穿过攻击不消耗盾；`reset` 回到 1 层满盾；HUD 绘制与 `longlinBreak`/`longlinReady` 音效触发正常。
- `npm run test:all`：**桌面 19/19、内容 7/7、进度 11/11、角色 10/10、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1、第一章自动通关 2/2**。
  - 序章自动通关：47.4s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 3。
  - 第一章 1-1：30.5s、甲、10 杀、最高连击 11、承伤 45、命中 34、技能 5；1-2：27.3s、乙、1 杀、最高连击 11、承伤 104、命中 33、技能 4。
- `node --check` 全部 js/mjs 通过；无未捕获 console error。

### 性能复测（同机 Chrome headless，默认 balanced，3×10s 中位数）

原始 JSON：`2026-12-29-CHAR-04-bailong-perf.json`（A / D-bailong 3×）。

| 场景 | p50 | p95 | p99 | >50ms 帧 | longtask | 命中 |
| --- | --- | --- | --- | --- | --- | --- |
| A（玄猿命中） | 16.7 | 33.5 | 50.0 | 3 | 0 | 48 |
| D-bailong（小白龙 + 潮湿标记） | 16.7 | 16.8 | 33.3 | 0 | 0 | 48 |

- **D-bailong p95 16.8ms、>50ms 0、longtask 0、命中 48**；A 本次 p95 33.5ms、>50ms 3，未复现 M1 统一组 16.8ms 基线。
- D-bailong 为小白龙占位模型（CHAR-05 尚未接入专属美术）+ 潮湿标记 + 基本四段，不替代 QLT-02 三角色统一验收；不声明整体性能改善，A 的 33.5ms 仍按残余风险保留。
- 未新增 `ctx.filter`/`shadowBlur`/逐帧大渐变；潮湿标记每目标仅 2 个椭圆 + 3 个小水滴。

### 视觉证据（1440×900，Chrome headless）

- `2026-12-29-CHAR-04-bailong-wet-status.png`：潮湿目标脚下青色水纹 + 头顶小水滴；HUD 显示小白龙、龙鳞「护盾」。
- `2026-12-29-CHAR-04-bailong-wet.png`：龙吟潮生命中 0 防目标，本次伤害 **40**（不吃自己潮湿），随后挂潮湿；HUD 护盾仍为 1 层。
- `2026-12-29-CHAR-04-bailong-shield-break.png`：龙鳞格挡后 HUD 显示「18.0s」充能倒计时与破裂「龙鳞」飘字/青环。
- 当前小白龙模型/头像仍回退玄猿占位；专属美术/音效待 CHAR-05。人工音频听感验收未做。

## 3. 边界与残余

- **已按用户指令推送 GitHub**：首次因网络连接失败未果，重试成功执行 `git push origin 9146dae:main`，将 `a058c59..9146dae`（CHAR-04 功能 `30b5e7f` 与回填 `9146dae`）推送到 `origin/main`；未强推，随后 CHAR-05 提交保留在本地。
- 小白龙专属程序化美术/音效仍待 **CHAR-05**；当前模型/头像为玄猿占位，HUD 名称/技能/被动已按 `bailong` 切换。
- 潮湿的计时在 `Enemy._tick` 中递减（随顿帧/暂停暂停）；`moveSpeed` 只影响移动/追击，攻击动作时序不变。
- 龙鳞充能在 `Player.update` 中递减（随暂停/顿帧暂停）；盾存在时不累计；`Player.reset` 恢复满盾。
- 未改动角色数值/时序/存档 schema；新增 `wetTime`、`moveSpeed` 为运行时状态，不进入内容数据 schema。
- 性能：D-bailong 本轮 p95 16.8ms，但 A 为 33.5ms，整体仍未复现 M1 16.8ms 统一基线；QLT-02 再统一验收。
- 多轮剧情对话 UI/结构仍未实现；人工长时试玩/真机触控与音频听感未做。

## 4. 下一步

**CHAR-05 小白龙程序化美术/音效**：随后 QLT-02 三角色回归/移动端/性能/试玩。
