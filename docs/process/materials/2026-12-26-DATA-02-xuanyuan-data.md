# 2026-12-26 · DATA-02 · 玄猿数据化：`heroes.js` + Player 读 hero def

> 任务：DATA-02 · 状态：done（依赖 DATA-01）
> 关联：[architecture.md](../../tech/architecture.md) 5.3、[data-schema.md](../../tech/data-schema.md) 2、[characters.md](../../design/characters.md) 4.1、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- 新增 `js/content/heroes.js`（`index.html` 中在 registry 后、player 前加载），通过 `Z.registerHero` 注册 `xuanyuan`：
  - stats：`maxHp 240 / maxMp 100 / mpStart 64 / mpRegen 2.4 / speed 310 / jumpVel -930`。
  - attacks：横云扫/挑月/破云/镇岳，damage 20/23/29/45，duration/cancelAt/hitStart/hitEnd/damage/poise/reach/height/knockX/lift/hitstop/heavy/lunge/slash 与原 `player.js` 常量逐项相同；按 schema 补 `back:12`（原 `playerMeleeHit` 的缺省值）。
  - skill：流火棍 cost 28、cooldown 5.0、duration 0.56、hit 0.10–0.27、damage 46、poise 34、reach 214、back 28、height 194、knockX 380、lift 640、hitstop 0.085、heavy、lunge 540；补 `cancelAt:0.56` 与 `slash:'skillArc'` 作为 schema 字段（当前 V0.2 技能仍走原 dodge 分支取消，代码不读取这两个字段，行为不变）。
  - dodge：踏云步 duration 0.27、invulnEnd 0.22、cooldown 0.75、speed 780；passive：无额外被动占位（沿用共通完美闪避回灵）。
- `js/player.js`：删除闭包里的 `ATTACKS/SKILL/DODGE` 与硬编码 maxHp/maxMp/speed/mp/jumpVel/mpRegen；`Player.reset()` 按 `game.heroId` 读取 `Z.HEROES[heroId]`（默认/回退 `xuanyuan`），设置 `heroId/heroDef/attacks/skill/dodge/passive/heroState/maxHp/maxMp/mpStart/mpRegen/speed/jumpVel`；所有行为方法改读实例数据。`Player.ATTACKS/SKILL/DODGE` 过渡别名指向玄猿数据，供 actors/hud 与旧断言继续使用（M3 CHAR-01 再迁）。
- `js/game.js`：构造时设置 `game.heroId = 'xuanyuan'`（在创建 Player 之前），为后续选角预留；没有新增 `setHero`/切换 UI（CHAR-01）。
- `tests/content.mjs` 增加第 6 组 DATA-02 断言：玄猿 stats/四段/技能/闪避数值、Player 与 hero def 的引用关系、过渡别名；初始组改为“初始只有玄猿、默认校验 ok + 其余 warnings”。
- `tests/mobile.mjs` 将“技能/闪避”两处固定 55/80ms 睡眠改为 `waitForFunction`（等待冷却/位移，1.5s 超时），避免负载下“闪避已完成/尚未开始”的时序误报；断言仍要求技能扣蓝冷却、闪避实际位移。
- 文档：architecture/data-schema 状态与迁移说明、testing/README、status/master-plan/AGENTS 同步。

## 2. 验证

- `npm run test:content`：**6/6 通过**（初始玄猿默认 ok、DATA-02 数据/Player 绑定、最小合法内容、错误定位、full 缺阵容、boot 失败提示）。
- `npm run test:all`：**桌面 19/19、移动 6/6、输入闭环 1/1**（46.4s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 2）。旧的玄猿断言（19/22/28/44、流火棍 28/5s、踏云步 0.22s 无敌）全部保持。
- `node --check` 全部 js/tests 通过。
- 过程说明：DATA-02 后首次/第二次 `test:all` 的 mobile 闪避步骤曾因固定睡眠太短出现“已完成/未开始”的负载时序失败；改为等待实际冷却/位移后稳定通过，未删除或弱化断言。

## 3. 结论与下一步

- DATA-02 验收“玄猿数值/时序与 V0.2 完全一致；旧测试过”满足；数据文件成为玄猿数值唯一真相，`Player` 不再持有硬编码攻击/技能/闪避/属性。
- 未完成/风险：`game.heroId` 目前只默认 `xuanyuan`，没有选角/切换（CHAR-01）；`Player.ATTACKS/SKILL/DODGE` 过渡别名仍被 actors/hud 使用，需在 CHAR-01 迁到 heroId 查表；其它英雄/章节/敌人数据尚未搬入。
- 下一步：**DATA-03 章节/关卡/波次数据 + 导演改造 + 序章适配**（`chapters.js`/`enemies.js`，序章三阵/回息/横幅/Boss 适配；`director` 新阶段枚举，旧断言等价迁移）。
