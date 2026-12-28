# 2026-12-26 · DATA-04 · BossEnemyBase + ChiyanBoss 拆分迁移

> 任务：DATA-04 · 状态：done（依赖 DATA-03）
> 关联：[architecture.md](../../tech/architecture.md) 5.4、[data-schema.md](../../tech/data-schema.md) 4、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- 新增 `js/bossbase.js`：`Z.BossEnemyBase extends Z.Enemy`。公共逻辑包括：
  - 从 `def.phaseThresholds` / `def.phaseNames` 初始化阶段阈值与名称；`phase=1`、`maxPhase`、`brokenDuration`（缺省 1.5）、`state='intro'`、`invuln=1.42`。
  - `displayName`：一阶段用 `def.name`，二/三阶段 `name + ' · ' + phaseNames[phase]`。
  - `checkPhase(game)` 按降序阈值计算目标阶段；`startRoar` 统一转场（`roar`、`invuln=1.22`、停步/落地、清空 poise、`game.onBossPhase`）。
  - `breakPoise(game)` 统一破绽（`broken`、poise 清零、停步/落地、`invuln=0`、`game.onBossBroken`）；`updateBroken(dt,game)` 统一破绽恢复（0.68s 冷却、poise 清零）。
  - 钩子 `_onPhaseChanged(game)` / `_onBroken(game)` 供具体 Boss 追加自己的速度/连段状态。
- 新增 `js/bosses/chiyan.js`：`ChiyanBoss extends Z.BossEnemyBase`。
  - 构造保留赤魇专属出生位置（x clamp 420..1130、y GROUND-150）、速度 138、comboCount/patternIndex/lastPattern/introFx/slamFx 等字段；不再重复公共 phase/名称/无敌/破绽字段。
  - 钩子：阶段变化时 `comboCount=0`、`speed=158/180`；破绽时 `comboCount=0`。
  - 原状态机整体迁移：intro、chase、swipe、slam、orbs、combo、roar、broken；伤害、时序、冷却、FX、音效、投射物数量/速度逐项保持。
  - 导出 `Z.ChiyanBoss`；保留 `Z.BossEnemy = ChiyanBoss` 过渡兼容别名（原 `BossEnemy` 名称已从运行时类移除）；注册 `Z.ENEMY_CLASSES.chiyan = ChiyanBoss`。
- `js/enemies.js`：移除 `BossEnemy` 类与 `chiyan` 类注册；保留 `Enemy` 基类、`Scout/Archer/Brute`、`spawnEnemy` 工厂（仍查 `Z.ENEMY_DEFS` + `Z.CONTENT.enemyClasses`）。
- `index.html`：加载顺序改为 `js/enemies.js → js/bossbase.js → js/bosses/chiyan.js → js/backdrop.js`；`bossbase.js` 必须在 `Enemy` 之后、`chiyan.js` 之前。
- 测试：
  - `tests/content.mjs` DATA-03 组增加 `BossEnemyBase`/`ChiyanBoss` 继承、注册、别名断言；用合成的 `TestBoss extends BossEnemyBase`（阈值 0.65/0.30）验证阶段 2/3 的 `startRoar`、`invuln=1.22`、`displayName` 与 `breakPoise`。
  - `tests/smoke.mjs` 流程断言新增运行时 `boss.constructor === ChiyanBoss`、`instanceof BossEnemyBase`、`instanceof Enemy`，以及一/二/三阶段 `displayName`。
- 文档：architecture（加载顺序/状态/5.4/变更记录）、data-schema（chiyan 类名）、chapters（Boss 拆分说明）、testing/README/status/master-plan/AGENTS 同步。

## 2. 验证

- `npm run test:content`：**7/7 通过**（DATA-03 组内新增 DATA-04 基类断言，不增组数）。
- `npm run test:all`：**桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（51.3s、甲、最高连击 34、承伤 0、命中 65、技能 8、拾取 2）。
- 旧赤魇断言保持：二阶段 60%→焚渊、焚珠 3 发、三阶段 30%→烬灭、三连斩、跪地破绽 +25% 等全部通过；`npm run test:perf -- --runs=1 --scenarios=B --measure-ms=1500 --warmup-ms=500` fixture 冒烟无页面错误（短窗单次非验收）。
- 逐项等价：赤魇 hp/攻击/防御/poise/阶段阈值/名称、所有招式伤害/时序/冷却/投射物/音效/震屏由旧类原样迁入 `ChiyanBoss`；公共阶段/破绽只抽方法，不改变调用时机。
- `node --check` 全通过。

## 3. 结论与下一步

- DATA-04 验收“赤魇行为/数值不变；`chiyan` id 规范；新 Boss 可继承 Base”满足；`BossEnemyBase` 的阶段阈值、转场、名称与破绽逻辑可由新 Boss 直接继承。
- 风险/后续：`Z.BossEnemy` 过渡别名暂留，后续可清理；`bossart.js` 仍按现有 `e.boss`/赤魇绘制分派，未做 Boss 美术注册表；`game.setHero/setStage`、v2 存档仍待后续任务。
- 下一步：**SAVE-01 进度 v2 存储 API + 设置新字段**。
