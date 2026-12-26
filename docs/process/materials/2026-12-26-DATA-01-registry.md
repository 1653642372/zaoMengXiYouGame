# 2026-12-26 · DATA-01 · 内容注册表 + 分阶段 `Z.validateContent()` + 测试骨架

> 任务：DATA-01 · 状态：done（依赖 DOC-03）
> 关联：[architecture.md](../../tech/architecture.md) 4/8 节、[data-schema.md](../../tech/data-schema.md) 8 节、[ADR-0008](../decisions.md)、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- 新增 `js/content/registry.js`（在 `index.html` 中紧跟 `core.js` 加载）：
  - `Z.CONTENT`：`heroes/chapters/enemyDefs/themes/enemyClasses/enemyArt/bossArt/heroArt/heroHooks` 九个 map。
  - 注册 API：`registerHero`、`registerEnemyType`、`registerEnemyClass`、`registerEnemyArt`、`registerBossArt`、`registerChapter`、`registerTheme`、`registerHeroArt`、`registerHeroHooks`；重复 key 记录为注册错误。
  - 派生索引：`Z.HEROES`、`Z.CHAPTERS`（按 order 排序）、`Z.STAGES`（按章节/关卡数组展开）、`Z.STAGE_BY_ID`、`Z.CHAPTER_BY_ID`、`Z.ENEMY_DEFS`、`Z.THEMES` 及 class/art/hook 别名；`Z.CONTENT_TARGETS` 提供最终 3/6/15/6/6 的 id 表。
  - `Z.validateContent()` 默认校验已注册条目；`Z.validateContent({full:true})` 追加最终全量阵容、heroArt、章节/关卡顺序要求；`Z.resetContent()` 供测试/热重载。
  - 校验覆盖：Hero 的 stats、4 段 AttackDef、skill、dodge、passive；EnemyDef 的数值/boolean/掉率/阶段阈值/phaseNames、classId/artId 引用、普通/精英/Boss 规则；Theme 的 palette；Chapter 的 order/themeId；Stage 的 id 归属、index、kind、parTime、波数、waves/enemies/type/x、clearHeal/banner；重复 hero/chapter/enemy/theme/stage id。
- `js/main.js`：boot 最前调用 `Z.validateContent()`；失败 `console.error` 具体 errors 并抛给现有 `showBootError`（显示 `bootNotice`），不创建 `ZMXY_APP/Game`。当前无内容注册时默认校验为 ok（只有 warnings），V0.2 可正常启动。
- 新增 `tests/content.mjs`（5 组）+ `package.json` 的 `test:content`（当前独立；QLT-01 再纳入 `test:all`）：
  1. 注册表/校验器已加载，空内容默认 ok + 覆盖度 warnings；
  2. 最小合法 xuanyuan + scout + prologue/0-1 注册/索引/引用校验通过；
  3. 重复英雄、非法 hitEnd、未知敌人 type、缺 classId/artId、未知英雄 id 都能定位到具体 id/字段；
  4. `full:true` 在空内容/仅序章时报告缺目标英雄/章节/heroArt；
  5. 通过请求拦截注入非法 hero，验证 boot 显示 `bootNotice` 且不创建 `ZMXY_APP`。
- 文档：architecture/data-schema 增加分阶段校验口径；testing/README 增加 content 测试；新增 ADR-0008。

改动文件：`js/content/registry.js`（新）、`js/main.js`、`index.html`、`tests/content.mjs`（新）、`package.json`、`docs/tech/architecture.md`、`docs/tech/data-schema.md`、`docs/tech/testing.md`、`docs/process/decisions.md`、`docs/process/development-log.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`。

## 2. 验证

- `node --check` 全部 js/tests 通过。
- `npm run test:content`：**5/5 通过**（0 失败）。
- 旧回归 `npm run test:all`：**桌面 19/19、移动 6/6、输入闭环 1/1**（49.0s、甲、最高连击 27、承伤 10、命中 63、技能 8、拾取 1）；未改玩法数值/手感/旧断言。
- 空内容默认 `Z.validateContent()` → `{ok:true, errors:[], warnings:[尚未注册英雄/章节/主题/关卡/敌人...]}`；`{full:true}` 对空内容 → `ok:false`，报缺 `wukong`/`bailong`/章节等。
- 实测错误样例：`heroes.xuanyuan.attacks[0].hitEnd：必须 >hitStart 且 ≤duration`；`stages.0-1.waves[0].enemies[0].type：未注册的敌人类型 "nope"`；`enemyDefs.scout.classId：未注册行为类 "scout"`。
- boot 失败路径：拦截 `registry.js` 注入 `Z.registerHero({id:'bad_hero'})` 后，`#bootNotice` 显示“未能启动游戏 内容数据不完整：heroes.bad_hero.id：未知英雄 id；…”且 `window.ZMXY_APP` 不存在。

## 3. 结论与下一步

- DATA-01 验收项“注册表 + validateContent + 测试骨架；错误指出具体 id/字段”全部满足。默认校验允许 M2 分阶段迁移；最终 full 验收留给 QLT-01/M9。
- 未完成/风险：真实 3 英雄/6 章/15 关数据尚未搬入（DATA-02~04 后续）；`tests/content.mjs` 尚未纳入 `test:all`（QLT-01）；`Z.resetContent()` 仅测试/热重载用，不参与正常 boot。
- 下一步：**DATA-02 玄猿数据化**（`heroes.js` 含 Attacks/Skill/Dodge/Stats；`Player` 读 def；旧静态属性过渡；数值/时序与 V0.2 完全一致，旧测试过）。
