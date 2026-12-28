# 2026-12-27 · UI-01 · 大地图接 v2 进度 + 动态简报/结算/下一关/角色卡 + 导航

> 任务：UI-01 · 状态：done（依赖 DATA-03、SAVE-01/02） · 提交：`ca59615`（已推送 `origin/main`；直接在 `main` 开发）
> 关联：[progression-save.md](../../design/progression-save.md) 7、[architecture.md](../../tech/architecture.md) 2.1/5.1/5.6、[data-schema.md](../../tech/data-schema.md) 3/10、[testing.md](../../tech/testing.md)、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)、ADR-0011

## 1. 结论

UI-01 验收（序章全流程 E2E；锁定/解锁/下一关/刷新保持；手机竖横屏；键盘）已满足：

- 大地图状态源从旧 `getRecords()` 切到 **v2 进度**：`getProgress()/isStageUnlocked()/getStageRecord()/getResumeStage()`；注册章节按 `Z.CHAPTERS`/`Z.STAGES` 动态生成关卡节点、最佳成绩、解锁/通关/筹备状态；未注册章节保留 `Z.WORLD_CHAPTERS` 展示元数据与「待开放」诚实态。
- 主菜单 → 大地图（章节/关卡/锁/记录/角色卡）→ 动态简报 → 战斗 → 动态结算 → 下一关/再战/返回大地图；简报返回/结算返回均回大地图，Esc 逐层返回。
- 动态简报：标题、副题、诗句、描述、目标、首领、当前行者底牌、迎战按钮均由 `Z.CHAPTERS`/`Z.STAGES`/`Z.ENEMY_DEFS`/`Z.HEROES` 数据生成。
- 动态结算：关卡名/章节名/角色名、五项数据、击败总数按当前关卡波次计算、新纪录/解锁提示、失败文案；序章保留 V0.2 既有文案与测试断言。
- 下一关：`nextStageId` 已解锁时显示「下一关 · <关卡名>」并聚焦；跨章时显示「解锁第X章 · <章名>」；点击后进入下一关简报。
- 角色卡：桌面地图右下与手机竖屏顶部显示当前行者（头像字/名/称号/定位），来自 `Z.HEROES[game.heroId]`；启动时 UI 从进度同步 `lastHeroId`/`lastStageId`。
- 响应式/键盘/触屏沿用并回归：桌面、手机竖/横屏、Tab/Enter/Escape、读屏标签、焦点归还。

## 2. 改动文件

### 2.1 `js/game.js`

- 新增 `Game#setStage(stageId)`：校验 `Z.STAGE_BY_ID` 存在，战斗/暂停中拒绝，供 UI 选关。
- 新增 `Game#setHero(heroId)`：校验 `Z.HEROES` 存在，战斗/暂停中拒绝，重置玩家配置；UI 启动时同步 `lastHeroId`。选人 UI 仍归 CHAR-01。
- `Game#finish`：`base.records` 改为当前 `stageId` 的 `getStageRecord()`（序章 0-1 与旧 `getRecords()` 等价；非序章不再误用 0-1 记录）；其余 `saved/locked/nextStageId/unlocked*` 保持 SAVE-02 口径。

### 2.2 `js/worldmap.js`

- 状态源改 v2；新增 `_stageInfo/_chapterStages/_chapterDone/_chapterUnlocked/_stateFor`：
  - 注册章节：关卡解锁/记录来自 `isStageUnlocked/getStageRecord`；章节解锁=任一关解锁；章节通关=末关 clears>0。
  - 未注册章节：沿用展示元数据；解锁=上一章末关 clears>0；关卡显示「待开放」且不可进入（不伪造可玩关卡）。
  - 主按钮优先 `getResumeStage()` 所在可玩关，否则章内首个可玩关；章节面板显示关卡最佳成绩（评级/最快/连击）。
- 关卡节点改为可交互 `button.world-stage-chip`（可玩关 `data-world-stage`，不可玩/待开放禁用）；主按钮带 `data-world-stage`。
- `_enterStage`：校验解锁 → `game.setStage` → `setLastStage` → `enterIntro`；未解锁点击显示 toast「尚未解封」。
- 新增 `_renderHeroCard`（桌面 `#worldHeroCard` + 手机 `#wmHeroCard`）；`focusDefault` 优先聚焦续玩关所在章节，回退序章。
- 保留 `Z.WORLD_CHAPTERS` 六章地貌/旧志元数据与内联 SVG 美术；仅作未注册章节的展示层数据。

### 2.3 `js/ui.js` / `index.html` / `css/game.css`

- `UI#openWorld`：若当前非 menu 先 `game.toMenu()`，再刷新地图、显示并聚焦；`btnIntroBackX/btnIntroBack/Escape(intro)` 与 `btnResultMenu` 均改为返回大地图。
- 动态简报：新增 `_renderIntro(stageId)`，填充 `introKicker/introTitle/introPoem/introCopy/introObjective/introBoss/introHeroLabel/introHeroPerk/introEnterStrong/introEnterSmall`；数据取 stage.intro 覆盖 chapter.intro，首领取波次中 `boss:true` 定义，角色取 `Z.HEROES[game.heroId]`。
- 动态结算：`_fillResult(r)` 改为按 `r.stageId/r.chapterId/r.heroId` 取关卡/章节/英雄；序章 0-1 保留 V0.2 标题「妖王伏诛」/失败「道心未折」「暂别落霞」/旧提示文案，其它关卡使用通用/首领文案；击败总数按 `stage.waves` 计算；新纪录提示带「解锁第X章/解锁关卡」。
- 下一关：新增 `#btnNextStage`（默认 hidden）；`_renderNextStage(r)` 在下一关存在且已解锁时显示并设置文案；点击 `_goNextStage` → `setStage/setLastStage/enterIntro`；显示下一关时 `#btnRetry` 降为 ghost，焦点移到下一关；无下一关/失败时保持 `#btnRetry` 主按钮与焦点。
- 角色卡：桌面右下 `.world-hero-card`、手机 `.wm-hero-card`；面板打开时桌面角色卡隐藏；移动端不产生横向溢出。
- 结算按钮「返回大地图」；简报返回按钮「返回大地图」；简介 aria-label 改「试炼简报」。
- `UI` 启动 `_syncFromProgress()` 同步 `lastHeroId/lastStageId` 到 Game。

### 2.4 测试

- `tests/worldmap.mjs` 6 → **8 组**：
  - 更新键盘/手机用例的 Esc 层级：简报 Esc → 大地图（聚焦当前章）→ Esc → 主菜单。
  - 新增「UI-01 角色卡与动态简报」：桌面/手机角色卡、动态标题/副题/诗句/描述/目标/首领/底牌/按钮、简报返回大地图。
  - 新增「UI-01 下一关与跨章解锁」：合成 1-1/1-2 与 huaguoshan 章节，验证 0-1 首通解锁第一章、跨章按钮「解锁第一章 · 花果山」、1-1→1-2 同章「下一关 · 花果山巅」、1-1/1-2 最佳成绩与可挑战态、非序章动态结算、失败结算与返回大地图；合成数据仅测试用，不写入正式内容。
- `tests/smoke.mjs`：Enter/Escape 用例更新为简报 Esc 返回大地图再返回主菜单；其余 19 项断言未删。
- `tests/progression.mjs`：未知版本用例的结算返回按钮流程更新为「返回大地图 → 返回山门 → 设置」；写入失败用例允许进入关卡时已写入空 v2（仅 `lastStageId`），仍断言失败后没有 0-1 记录且内存保留。
- `tests/mobile.mjs`：新增手机角色卡断言；其余 6 项通过。

### 2.5 文档

- `status.md`、`development-log.md`、`docs/process/materials/2026-12-27-UI-01-v2-map-intro-result.md`、`decisions.md`（ADR-0011）、`architecture.md`、`data-schema.md`、`testing.md`、`progression-save.md`、`v1.0-master-plan.md`、`docs/README.md`、根 `README.md`、`AGENTS.md` 页脚。

## 3. 验收对照

| UI-01 验收 | 证据 |
| --- | --- |
| 主菜单入口 → 大地图（章节/关卡/锁/记录/角色卡） | worldmap 组 1/4/7；角色卡 `#worldHeroCard`/`#wmHeroCard`；v2 进度/记录/锁定态 |
| 动态简报 | worldmap 组 7：序章数据字段逐项断言；合成 1-1/1-2 简报断言 |
| 动态结算 | smoke 组 12/16（序章胜利/失败）；worldmap 组 8（非序章胜利/失败/解锁提示） |
| 下一关 | worldmap 组 8：跨章 0-1→1-1、同章 1-1→1-2、按钮文案/焦点/进入简报；无下一关（真实当前内容 0-1）隐藏 |
| 锁定/解锁 | worldmap 组 3/4/6；0-1 首通解锁 1-1/第一章；1-1 首通解锁 1-2 |
| 刷新保持 | worldmap 组 4 刷新后大地图状态；progression 11 组 v2 持久化/迁移/清档 |
| 手机竖横屏 | worldmap 组 5/6 + mobile 6/6；角色卡/浮卷/触控/无横向溢出 |
| 键盘 | worldmap 组 2（Enter/Escape/Tab/焦点）；smoke Enter/Escape |
| 序章全流程 E2E | playthrough 1/1（只发输入，46.6s、甲、连击 39、承伤 0） |

## 4. 验证

环境：Windows；Node v22.20.0；Chrome 159.0.8154.113 Headless；`file://`；npm cache `D:\nodeJs\node_cache`（D 盘），`node_modules` 位于工作区。

| 命令 | 结果 |
| --- | --- |
| `npm test` | 桌面冒烟 **19/19** |
| `npm run test:worldmap` | 大地图 **8/8** |
| `npm run test:mobile` | 移动端 **6/6** |
| `npm run test:playthrough` | 自动通关 **1/1**（46.6s、甲、最高连击 39、承伤 0、命中 63、技能 7、拾取 2） |
| `npm run test:content` | 内容校验 **7/7** |
| `npm run test:progression` | 进度存储 **11/11** |
| `node --check`（js 全部 24 文件） | 通过 |
| `git diff --check` | 通过 |

原始输出见 [2026-12-27-UI-01-test-output.txt](2026-12-27-UI-01-test-output.txt)。

### 4.1 截图证据（puppeteer，file://）

- 桌面大地图 + 角色卡（1440×900）：[2026-12-27-UI-01-world-hero.png](2026-12-27-UI-01-world-hero.png)
- 动态简报（序章 0-1，数据驱动标题/诗句/目标/首领/底牌）：[2026-12-27-UI-01-intro-dynamic.png](2026-12-27-UI-01-intro-dynamic.png)
- 手机竖屏大地图 + 角色卡（390×844，DPR 2）：[2026-12-27-UI-01-mobile-hero.png](2026-12-27-UI-01-mobile-hero.png)

## 5. 设计说明与残余风险

- **不伪造可玩关卡**：当前正式内容仍只有 `0-1`；huaguoshan 未注册，仍显示「试炼筹备中/待开放」。下一关/跨章解锁用测试内临时合成的 1-1/1-2 验证；M4 正式落章节后自动生效，无需再改 UI 逻辑。
- **角色卡仅展示**：`screen-heroes` 选人、角色切换 UI、HERO_HOOKS/HERO_ART 分派仍归 CHAR-01；当前只有玄猿，卡片显示当前行者，未伪造多角色。
- **序章文案兼容**：动态简报诗句使用 `chapters.js` 的 `stage.intro.poem`（「暮色燃尽群山，妖雾封锁古道。」），与旧 HTML 静态句不同；结算标题/失败文案保留序章 V0.2 兼容覆盖，避免破坏旧回归与既有观感。
- **返回路径变化**：按 GDD/UI-01，简报返回与结算「返回大地图」改为回大地图，Esc 逐层返回；旧 smoke/worldmap/progression 对应断言已等价更新（未删覆盖）。
- **展示元数据**：未注册章节仍使用 `Z.WORLD_CHAPTERS` 的旧志/地貌/人物与关卡名；章节正式注册后 `_chapterStages` 优先用 `Z.CHAPTERS`，旧志文案仍取展示元数据。
- **下一步**：QLT-01 把 `test:content`/`test:progression` 纳入 `test:all` 并整理脚本；M3 CHAR-01 起做选人/多角色。
