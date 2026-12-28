# 2026-12-28 · CHAR-01 · 角色框架 + 三英雄数据 + 选人 UI + HUD 扩展

> 任务：CHAR-01 · 状态：done（依赖 DATA-02、UI-01） · 提交：`01c756c`（已推送 `origin/main`；直接在 `main` 开发）
> 关联：[characters.md](../../design/characters.md)、[architecture.md](../../tech/architecture.md) 5.1/5.3/5.6、[data-schema.md](../../tech/data-schema.md) 2、[testing.md](../../tech/testing.md)、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)、ADR-0012

## 1. 结论

CHAR-01 验收（可切三人、战斗中不可切、选择持久化、玄猿回归不变、选人/焦点/移动端）已满足：

- `js/content/heroes.js` 补齐孙悟空/小白龙数据（stats、四段、技能、闪避、被动、comboName），玄猿数值/时序保持 V0.2 不变。
- 角色框架：`Player.reset` 按 `game.heroId` 读取 hero def 并初始化 `heroState`/`heroHooks`；`HERO_HOOKS` 的 `reset/prepareHit/afterHitLanded/afterPerfectDodge/beforeTakeHit/update` 分派已接入 `Player`/`Game`（合成 hook 测试通过）；`Player.ATTACKS/SKILL/DODGE` 静态别名已移除。
- `HERO_ART` 分派：玄猿原绘制注册为 `Z.HERO_ART.xuanyuan`；`Z.Actors.drawPlayer` 按 `p.heroId` 查表，未注册角色回退玄猿绘制（孙悟空/小白龙专属美术在 CHAR-03/05 注册）。
- 选人 UI：新增 `screen-heroes`，主菜单「角色」按钮与大地图角色卡均可进入；三张卡展示名称/称号/定位/难度/普攻/技能/闪避/被动/当前选中；点击或键盘 Enter 选择，`aria-pressed`/焦点/Escape 归还；选择写 `lastHeroId` 刷新保持；地图角色卡、简报角色底牌、结算角色名同步。
- HUD 扩展：头像面板按 `heroId` 动态显示名称/称号/配色/头像（未注册美术回退玄猿头像），技能栏按角色动态显示普攻名/技能名/耗灵/冷却/闪避名，新增被动区（玄猿无额外被动不显示；悟空斗势/小白龙龙鳞在 hook 初始化状态后显示 pips/护盾，CHAR-02/04 实现具体效果）；开局提示与暂停/竖屏阶段名改读关卡数据。
- 战斗中/暂停中 `setHero`/`setStage` 拒绝；返回菜单/结算后可切换。

## 2. 改动文件

- `js/content/heroes.js`：三英雄完整数据；玄猿 `comboName:'破军四式'`；悟空/小白龙 `comboName`、stats/四段/技能/闪避/被动（数据与 `characters.md` 一致）。
- `js/player.js`：`heroHooks/heroState` 初始化与 `reset` hook；`beforeTakeHit` 格挡（返回 `blocked` 时 0.35s 无敌、不扣血）；`afterPerfectDodge`/`update` 分派；闪避残影快照加 `heroId`；技能拒绝提示改用 `this.skill.name`；移除静态别名。
- `js/game.js`：`playerMeleeHit` 调 `prepareHit`/`afterHitLanded`；`setTouchMode`/`_startBattle` 提示按当前角色技能/闪避名生成。
- `js/actors.js`：技能姿势/刀光改读 `p.skill`；`drawXuanPlayer` 注册为 `Z.HERO_ART.xuanyuan`；`Actors.drawPlayer` 按 `heroId` 分派并回退玄猿绘制。
- `js/hud.js`：头像面板/技能栏/技能名与冷却按 heroId 动态并分别缓存；新增 `_passive` 被动区；移除 `Z.Player.SKILL/DODGE` 引用；关卡标题/波次兜底改读 stage/chapter 数据。
- `js/ui.js`：`screens.heroes`；`btnHeroes`/`screen-heroes`/`btnHeroesBack*`/`heroCards`；`openHeroes/closeHeroes/_renderHeroes/_selectHero/_focusSelectedHero/refreshHeroUI`；Escape 返回来源屏（主菜单/大地图）；`tick`/`_pauseSummary` 阶段名改读 stage 数据。
- `index.html`：主菜单「角色」按钮与 `menuHeroLine`；`screen-heroes` 骨架；大地图角色卡改按钮 `data-open-heroes`。
- `css/game.css`：选人屏三卡（桌面三列/手机单列）、角色卡选中态/焦点、主菜单行者行、地图角色卡按钮复位。
- `js/worldmap.js`：角色卡 `data-open-heroes` 点击进入选人屏（返回大地图）。
- `tests/heroes.mjs`（新增 5 组）：三英雄数据/校验/美术注册/别名移除；HERO_HOOKS 六类分派；切换属性/攻击表/技能/闪避/HUD/战斗锁定/玄猿回归；选人 UI/键盘/焦点/刷新/地图/简报同步；手机竖屏选人/触控/无溢出/地图角色卡。
- `tests/content.mjs`：初始英雄数 3、缺英雄警告改为缺章节；DATA-02 组改验证静态别名已移除；full 模式仍验证缺章节/缺英雄美术等。
- `package.json`：新增 `test:heroes` 并纳入 `test:all`（现为 smoke+content+progression+heroes+worldmap+mobile+playthrough）。
- 文档：status、开发日志、本材料、characters.md、data-schema.md、architecture.md、testing.md、master-plan、docs README、根 README、decisions.md（ADR-0012）、AGENTS 页脚。

## 3. 验证

环境：Windows；Node v22.20.0；Chrome 159.0.8154.113 Headless；`file://`；npm cache `D:\nodeJs\node_cache`（D 盘），`node_modules` 位于工作区。

| 命令 | 结果 |
| --- | --- |
| `npm run test:all` | **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、移动 6/6、自动通关 1/1** |
| 自动通关摘要 | 47.3s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 3 |
| `node --check`（js 全部 24 文件） | 通过 |
| `git diff --check` | 通过 |

原始输出见 [2026-12-28-CHAR-01-test-output.txt](2026-12-28-CHAR-01-test-output.txt)。

### 3.1 截图证据（puppeteer，file://）

- 桌面选人屏三卡：[2026-12-28-CHAR-01-heroes.png](2026-12-28-CHAR-01-heroes.png)
- 手机竖屏选人屏（390×844，DPR2）：[2026-12-28-CHAR-01-mobile-heroes.png](2026-12-28-CHAR-01-mobile-heroes.png)
- 孙悟空战斗 HUD（名称/称号/技能栏/被动名已切换；角色模型与头像仍为玄猿占位绘制，专属美术待 CHAR-03）：[2026-12-28-CHAR-01-wukong-hud.png](2026-12-28-CHAR-01-wukong-hud.png)

## 4. 说明与残余风险

- **被动行为尚未实现**：斗势（CHAR-02）、潮湿/龙鳞（CHAR-04）的 hook 与 HUD 状态显示待后续任务；当前 `HERO_HOOKS` 分派框架已就绪，HUD 被动区已预留 pips/护盾绘制。
- **专属美术/音效未实现**：孙悟空/小白龙暂以玄猿绘制回退占位（HUD 头像同理），技能/攻击刀光仍为玄猿视觉；`Z.HERO_ART` 仅注册 `xuanyuan`，full 校验仍会报缺少悟空/小白龙英雄美术，CHAR-03/05 补齐。
- **技能/普攻视觉时序**：`actors.js` 普攻姿势仍按玄猿节奏绘制，悟空/小白龙四段时序略有差异；伤害/判定/冷却已按数据生效，视觉待 CHAR-03/05。
- **选人入口**：主菜单「角色」、大地图角色卡、键盘/触屏；战斗中/暂停中不可切。`lastHeroId` 启动同步；`lastStageId` 由 UI-01 同步。
- 下一步：**CHAR-02 孙悟空战斗实现（斗势/技能强化/伤害公式扩展/HUD）**，随后 CHAR-03 美术音效、CHAR-04 小白龙、CHAR-05 美术音效、QLT-02。
