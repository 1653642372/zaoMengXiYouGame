# 2026-12-28 · CHAR-02 · 孙悟空战斗实现：斗势与千钧一棒

> 任务：CHAR-02 · 状态：**已推送 `origin/main` `efafd04`**（功能提交 `0c334ba`、文档回填 `efafd04`；推送后本地与远端一致）
> 关联：[characters.md](../../design/characters.md) 4.2/5/6.4、[architecture.md](../../tech/architecture.md) 角色钩子、[data-schema.md](../../tech/data-schema.md)、[testing.md](../../tech/testing.md)、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- 新增 `js/heroes/wukong.js`，注册 `Z.HERO_HOOKS.wukong`：
  - `reset`：初始化 `heroState.stacks=0/stackTimer=0` 及攻击/技能起手快照字段。
  - `prepareHit`：按起手时斗势层数写入 `hit.extraMul = 1 + 0.04 × stacks`；技能额外写入 `hit.flat = 8 × stacks`。同一次攻击/技能跨帧、多目标都使用同一快照。
  - `afterHitLanded`：技能首次成功命中后清层（多目标仍按旧层数结算）；普攻第 4 段命中任意敌人 +1 层，同一次第 4 段由 `attackSerial` 去重，最多 +1。
  - `afterPerfectDodge`：完美闪避 +1 层并刷新 8 秒（与共通 +6 灵同一次触发）。
  - `update`：斗势 8 秒倒计时，归零清层；角色死亡时清层；暂停由 `Game.update` 直接返回，不推进计时。
- `js/player.js`：新增 `attackSerial`/`skillSerial`，在 `startAttack` 与 `_tryStartSkill` 起手时递增，供钩子区分同一次攻击/技能与下一次起手；`Player.reset` 仍通过 hook reset 清空斗势。
- `js/game.js`：`playerMeleeHit` 生成的 `hit` 增加 `stage`（第几段普攻），供 `afterHitLanded` 识别第 4 段；不改变伤害/击退/破势等原字段。
- `js/enemies.js`：`Enemy.takeHit` 统一伤害公式扩展为：
  `final = max(1, round((hit.damage + hit.flat) × breakMul × wetMul × hit.extraMul − defense))`
  其中 `breakMul` 保持 Boss 破绽 1.25 / 精英 1.15；`wetMul` 预留 `wetTime>0` 时 1.08（CHAR-04 接入）；`extraMul` 为斗势乘区，默认 1。玄猿/小白龙无钩子时数值与 V0.2 完全一致。
- `index.html`：在 `js/content/themes.js` 后、`js/player.js` 前加载 `js/heroes/wukong.js`。
- HUD：`js/hud.js` 已有 `passive.id === 'doushi'` 的 3 个火金 pips 与 8 秒计时条，读取 `heroState.stacks/stackTimer`；CHAR-02 接入真实状态后可见，满层与清空状态截图见下。

## 2. 验证

### 自动化

- `npm run test:heroes`：**7/7 通过**（原 5 组 + CHAR-02 2 组）：
  - `CHAR-02 斗势`：四段对 1 防 = 20/23/29/49；第 4 段命中后 1 层/8 秒；同一次第 4 段命中多目标只 +1 且都按 0 层结算 49；完美闪避 +6 灵/+1 层；上限 3 层、满层再获得刷新 8 秒、5 秒后剩 3 秒、7.9 秒仍 3 层、再过 0.11 秒归零；受伤不清零；重置与死亡清零；1 层/3 层普攻 1 段对 1 防 = 21/23（每层 +4%）；HUD 被动区绘制无异常。
  - `CHAR-02 千钧一棒`：3 层对 4 防 = 81；首次命中后层数/计时归零；同次技能双目标均 81；未命中不消耗；清层后下一发对 4 防 = 48；同一技能跨帧第二目标仍按旧层数 81。
- `npm run test:all`：**桌面 19/19、内容 7/7、进度 11/11、角色 7/7、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1、第一章自动通关 2/2**。
  - 序章自动通关：50.7s、甲、最高连击 34、承伤 10、命中 64、技能 8、拾取 1。
  - 第一章 1-1：28.3s、甲、10 杀、最高连击 9、承伤 45、命中 34、技能 4；1-2：26.8s、乙、1 杀、最高连击 13、承伤 88、命中 32、技能 4。
- `node --check`：修改的 js/mjs 均通过；无未捕获 console error。

### 视觉证据

- `2026-12-28-CHAR-02-wukong-doushi.png`：孙悟空战斗中 HUD「被动·斗势」3 个火金 pips 全亮 + 8 秒计时条（1440×900，无页面错误）。
- `2026-12-28-CHAR-02-wukong-skill-81.png`：3 层千钧一棒命中 4 防目标，伤害飘字 **81**，技能进入 6.0s 冷却，pips 清空为未点亮状态。
- 注：孙悟空模型仍为 CHAR-01 的玄猿占位绘制，HUD 名称/技能/被动已按 `wukong` 切换；专属美术/音效待 CHAR-03。

## 3. 边界与残余

- **已按用户指令推送 GitHub**：`git push origin main` 将 `056e3af..efafd04`（CHAR-02 功能 `0c334ba` 与回填 `efafd04`）推送到 `origin/main`；未强推，推送后本地与远端一致；随后状态回填提交亦已推送。
- 小白龙潮湿/龙鳞行为与专属美术音效仍待 CHAR-04/05；悟空专属美术/音效待 CHAR-03；多轮剧情对话 UI 未实现。
- CHAR-02 未新增渲染热路径；本次未重跑 `test:perf`，不声明性能改善或新性能验收（QLT-02 再做三角色性能/回归记录）。
- HUD 在 0 层时显示 3 个未点亮菱形（保留容量提示），3 层时为火金高亮；计时条仅在 `stackTimer > 0` 时显示。

## 4. 下一步

**CHAR-03 孙悟空美术/音效**：程序化全套状态、残影、HUD 头像/卡、技能特效与合成音效；保持无 `ctx.filter`/逐帧 `shadowBlur` 热路径。
