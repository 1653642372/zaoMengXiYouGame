# 进度、解锁、存档与设置

> 状态：已批准 · SAVE-01/02 进度 v2 存储 API、迁移/损坏/清档/存储不可用加固与测试已实现；UI-01 已把大地图/动态简报结算/下一关切到 v2（选人屏仍归 CHAR-01）
> 最后更新：2026-12-27
> 关联任务：SAVE-01、SAVE-02、UI-01、DATA-03
> 字段级 schema 见 [../tech/data-schema.md](../tech/data-schema.md)；接口见 [../tech/architecture.md](../tech/architecture.md)

## 1. 目标

- 把 V0.2 只有一个「落霞谷全局最佳战绩」变成**逐关记录 + 顺序解锁 + 记住上次角色/关卡**。
- 不引入养成：没有经验、等级、装备、货币、背包。玩家只通过通关解锁内容、刷最佳评级。
- 旧存档无损迁移；LocalStorage 不可用/内容损坏时不崩溃；可按用户操作清除全部进度。
- 三端（键盘、触屏、手机竖/横屏）都能完成「大地图 → 选关 → 选角 → 简报 → 战斗 → 结算 → 下一关」。

## 2. 解锁链

关卡全局顺序（15 关，来自 `Z.STAGES`）：

```
0-1 →
1-1 → 1-2 →
2-1 → 2-2 → 2-3 →
3-1 → 3-2 → 3-3 →
4-1 → 4-2 → 4-3 →
5-1 → 5-2 → 5-3
```

- **关卡解锁**：`index === 0` 的 `0-1` 始终解锁；其余关卡解锁 ⇔ 全局顺序中的前一关 `clears > 0`。不单独存储 unlocked 列表。
- **章节解锁**：该章第一关解锁（即上一章末尾已通关；序章始终解锁）。
- **章节通关**：该章最后一关 `clears > 0`。序章通关 = `0-1` 有通关记录。
- 解锁只进不退：已通关记录不被覆盖成未通关。除清档外，不锁回任何关卡。
- UI 统一调用推导函数（建议 `Z.isStageUnlocked(progress, stageId)`、`Z.getStageStatus`）；`game.setStage` 只校验 stage 存在，UI 负责不让点锁定关（测试可直接选任意关）。
- 关卡变动（以后加章）时：把新关卡追加到 `Z.STAGES` 末尾；已有存档的解锁自动沿链推进。

## 3. 评分与每关记录

```
score = 100
      − floor(damageTaken / 4.5)
      − max(0, floor((elapsed − parTime) / 6))
      + min(10, floor(maxCombo / 3))
甲：score ≥ 88    乙：68 ≤ score < 88    丙：score < 68
```

- `elapsed`：战斗计时（秒，保留 1 位）；`damageTaken`：承伤总量；`maxCombo`：最高连击。沿用 V0.2 的 `Game.finish` 计算方式。
- `parTime` 来自关卡数据：序章 160s；新关卡小怪 100s、精英 130s、Boss 160s（初版）。
- 胜利时记录；失败只显示本次数据，**不写进度**（`clears` 不增加）。
- 每个关卡一条记录（跨角色共享，不按角色分开）：

| 字段 | 类型 | 更新规则 |
| --- | --- | --- |
| `clears` | 整数 ≥0 | 每次胜利 +1 |
| `bestGrade` | `'' / '甲' / '乙' / '丙'` | 取更高等级；甲>乙>丙；空字符串表示尚无 |
| `bestTime` | 数字秒 或 `null` | 取更小；首次写入；null 视为无 |
| `bestCombo` | 整数 ≥0 | 取更大 |

- 结算显示「新纪录」：首次通关、最佳时间刷新、最高连击刷新、最佳评级提升；首次通关另有「解锁下一关/下一章」提示。
- 「下一关」：胜利后若存在全局下一关且已解锁，结算页主按钮显示「下一关 · <名称>」；若下一关属于新章节，主按钮/横幅显示 `解锁第一章 · 花果山`；最终关 `5-3` 通关显示「问心五境 · 全通」终局文案并返回大地图。
- 失败页面保留「再战 / 返回大地图」，显示失败原因提示（沿用现有 `resultTip` 机制即可）。

## 4. LocalStorage 键与数据

| 键 | 内容 | 备注 |
| --- | --- | --- |
| `zmxy.settings.v1` | 音频、震动、画质、顿帧强度 | 沿用旧键并**追加字段**，旧数据读取时补默认值 |
| `zmxy.progress.v2` | 进度（新） | 唯一被写入的进度键 |
| `zmxy.records.v1` | V0.2 旧战绩 | 只读用于一次性迁移；不再写入；清档时一并删掉 |
| `zmxy.progress.v2.backup` | 迁移/覆盖前的原始字符串（可选） | 仅在需要保护未来版本数据时写，不参与游戏逻辑 |

### 4.1 进度数据（示例）

```json
{
  "version": 2,
  "lastHeroId": "xuanyuan",
  "lastStageId": "1-2",
  "stages": {
    "0-1": { "clears": 3, "bestGrade": "甲", "bestTime": 47.8, "bestCombo": 34 },
    "1-1": { "clears": 1, "bestGrade": "乙", "bestTime": 88.2, "bestCombo": 21 }
  }
}
```

- `lastHeroId`：`xuanyuan` / `wukong` / `bailong`；未知值回落 `xuanyuan`。每次选人立即写。
- `lastStageId`：上次**打开或挑战**的合法关卡 id；不存在/未知/无法解析时回退到第一个可玩关卡（通常是 `0-1`）；即使它当前未解锁，也仅用于“回到上次”，UI 会选择第一个已解锁关。
- `stages` 只需包含有通关记录的关卡；未知 stage id 在读入时丢弃；字段不合法的单条记录丢弃或清洗，不影响其他关卡。
- 不保存**临时状态**：当前血量/灵力、Boss 阶段、波次、进行中的战斗、粒子/动画、本局统计、选中的关卡 list（只有 `lastStageId`）。刷新页面后只能从地图重新进入关卡。
- 三个角色各自不需要独立存档/熟练度。

### 4.2 设置数据

```json
{ "sound": true, "shake": true, "quality": "balanced", "hitstopScale": 1 }
```

| 字段 | 取值 | 默认 | 说明 |
| --- | --- | --- | --- |
| `sound` | boolean | `true` | 音效与配乐总开关（保留） |
| `shake` | boolean | `prefers-reduced-motion` 为 true 时 `false`，否则 `true` | 镜头震动（保留） |
| `quality` | `high` / `balanced` / `low` | `balanced` | 画质档：DPR 上限/粒子系数；见性能文档 |
| `hitstopScale` | `1` / `0.5` / `0` | `1` | 顿帧强度：标准 / 减弱 / 关闭；只缩放 hitstop 时长，不改伤害/冷却/预警 |

- 读取旧设置缺少 `quality`/`hitstopScale` 时使用默认值；非法值回默认值；写入失败按现有逻辑提示（`settingsSaveStatus`）并在当前会话内存生效。
- 设置与进度分开：**清除进度不重置设置**。

## 5. 迁移与容错

### 5.1 旧战绩迁移（一次性）

触发条件：读不到有效 `zmxy.progress.v2`，且 `zmxy.records.v1` 可解析。

- 旧 `records` 字段：`clears`（整数）、`bestCombo`（整数）、`bestTime`（正数或 null）、`bestGrade`（字符串）。沿用 V0.2 的 `_loadRecords` 清洗规则。
- 若 `clears > 0`：在新进度中写 `stages['0-1'] = { clears, bestCombo, bestTime, bestGrade }`，`lastHeroId:'xuanyuan'`、`lastStageId:'0-1'`，然后（storage 可用时）写入 `zmxy.progress.v2`。于是旧玩家自动解锁第一章。
- 若 `clears === 0`：仍创建新进度（无记录），但不解锁第一章；旧档的存在不影响新档。
- 旧 `zmxy.records.v1` **保留不删**，只读；若新键已存在，不再看旧键（防止已清档后被旧档“复活”）。
- 迁移后第一次成功写新键即可。若写失败（本地存储满/禁用），本次会话内存中保留迁移结果，后续重试写；设置页显示保存状态。
- 清档：删除 `zmxy.progress.v2`、`zmxy.progress.v2.backup` 与 `zmxy.records.v1`，重置内存进度，`lastHeroId`/`lastStageId` 回默认；避免下次启动又迁移旧战绩。

### 5.2 损坏与未知版本

- JSON 解析失败 / 非对象：按全新进度处理，不抛异常；不主动崩溃或阻塞启动。
- `version !== 2` 的未知/未来数据：不读其字段、不覆盖原值；在内存用全新进度，并标记该存储不可写（本次会话不保存进度）；设置页显示“存档版本不兼容，本次进度不保存”（文案可由 UI 定稿）；不要写回旧键。用户明确清档后可重新开始。
- `version === 2` 但部分字段损坏：逐字段清洗，合法的关卡记录保留。`stages` 不是对象 → 空对象；`clears` 取非负整数；`bestTime` 必须是非负有限数或 null；`bestGrade` 仅甲乙丙/空；`lastHeroId` 未知回落 xuanyuan；`lastStageId` 不存在回落第一可玩关。写入时只写清洗后的对象。
- LocalStorage 完全不可用：沿用现有 `Storage.available=false` 的会话内存方案；进度/设置只在本次页面有效，并在设置/结算等处给出提示，不阻塞游玩。
- 多标签页/旧页面同时改写：本期不做冲突协调；每次结算写入前重新读取 progress 合并（至少按 stageId 合并 `clears` 与最佳值），避免新开页面用旧内存覆盖。实现可做“读-合并-写”，并在文档记录；若来不及则列为已知边界。

## 6. Storage 接口（行为约定）

> SAVE-01/02 已实现 `Z.Storage` 的 v2 API（`getProgress/getStageRecord/isStageUnlocked/getNextStage/submitStageResult/setLastHero/setLastStage/resetProgress`、`isProgressLocked()`、`getResumeStage()`）与旧 `getRecords/submitWin/clearRecords` 兼容层；`Game.finish` 已接 `submitStageResult` 并输出 `saved/locked`，`tests/progression.mjs` 11 组通过（第 8 节 1–12 + 80 组 fuzz + 存储不可用/写入失败）。未知版本锁定、损坏/旧档边界口径见 ADR-0010；UI-01 尚未改用 `getProgress/isStageUnlocked/getResumeStage`。

保持现有 `Z.Storage` 结构，新增/调整（名字可微调，但行为一致；最终以 architecture 文档为准）：

| 方法 | 返回 | 说明 |
| --- | --- | --- |
| `getProgress()` | 深拷贝的进度对象 | 永不返回内部可变引用 |
| `getStageRecord(stageId)` | 记录或 null | 不存在返回 null |
| `isStageUnlocked(stageId)` | boolean | 按解锁链+当前进度推导 |
| `getNextStage(stageId)` | 下一个 stageId 或 null | 全局顺序的下一关（不管是否通关/解锁） |
| `submitStageResult(stageId, result)` | `{ firstClear, newBestTime, newBestCombo, newBestGrade, progress, unlockedStageId, unlockedChapterId }` | 只在胜利时调用；写内存+存储；合并旧记录 |
| `setLastHero(heroId)` / `setLastStage(stageId)` | boolean | 只接受合法 id；写进度 |
| `resetProgress()` | 新进度对象 | 清两个进度键（含旧档）并重置内存；不动设置 |
| `getSettings()` / `updateSettings(patch)` | 沿用现有 | 增加 quality/hitstopScale 的校验与默认值 |

- `result` 至少含 `win, elapsed, maxCombo, damageTaken, grade`；`submitStageResult` 会补 `firstClear`；`Game.finish` 把返回值合入 `game.result`（`newUnlock`、`nextStageId` 等供 UI）。**只在 `game.state==='playing'` 的胜利 finish 里调用一次**，失败不调用。
- 旧方法 `getRecords()`、`submitWin()`、`clearRecords()` 保留为兼容适配层（指向 `0-1` 记录 / `resetProgress`），现有测试在 M2 逐条迁到新 API；`clearRecords` 的语义按“清进度”处理。
- 所有写入返回成功/失败；存储不可用时更新内存并返回失败，UI 用现有保存状态提示。

## 7. 界面流程与文案

### 7.1 主菜单

- 主按钮「启程」→ 大地图；次按钮「角色」→ 角色选择；旧「踏入落霞谷」不再直接开战。
- 菜单底部或面板显示当前角色名与「已通关 x / 15」摘要；无记录时仍显示现有欢迎语风格。
- 继续保留「战斗指南」「设置」。

### 7.2 大地图（`screen-world`）

- 区块：章节列表（序章 + 5 章；章名/副题、锁/可挑战/已通关、最佳成绩）、当前章节关卡节点（0-1 或 3 个节点，锁定/可挑战/已通关 + 最佳评级/时间）、当前角色卡（可切换）、返回主菜单。
- 点击锁定关卡：不可进入；显示锁定提示/前置关名称（读屏也可读）。点击已解锁关卡：`game.setStage(id)` → 简报。
- 章节默认选中：上次 `lastStageId` 所在章；若未解锁则选第一个已解锁章。焦点放当前可玩关卡；`Esc` 返回主菜单（如现有弹层行为一致）。
- 首通/刷新/返回后都会重新渲染状态，不缓存旧 DOM。

> **UI-01 已落地（2026-12-27）**：大地图状态源改为 `getProgress()/isStageUnlocked()/getStageRecord()/getResumeStage()`；注册章节按 `Z.CHAPTERS`/`Z.STAGES` 生成关卡、解锁与最佳成绩，未注册章节保留 `Z.WORLD_CHAPTERS` 展示元数据并标「待开放」不可进入（当前正式内容仍只有 0-1）。关卡 chip/主按钮选关进入简报；桌面/手机角色卡显示 `Z.HEROES[game.heroId]`（选人屏与切换仍归 CHAR-01）；简报/结算返回大地图，Esc 层级为简报→大地图→主菜单。UI-MAP-02 只重做地图视觉（深色云海长卷、玉璧徽章/玉牌、古籍卷轴面板），以上 v2 接线与解锁边界不变。详见 ADR-0009/0010/0011/0013 与 [UI-01 材料](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)。

### 7.3 角色选择（`screen-heroes`）

- **现状（UI-01 后）**：`Game#setHero(id)` 已提供（校验存在、非战斗/暂停可切、重置玩家配置），启动时 UI 从 `lastHeroId` 同步；大地图仅显示当前行者角色卡。`screen-heroes` 三卡选择/切换 UI、HERO_HOOKS/HERO_ART 分派仍归 **CHAR-01**，未伪造多角色。
- 三张卡片：名字/称号、定位、上手难度、普攻名、技能（耗蓝/冷却/效果）、被动说明、当前选中标记（高亮 + `aria-pressed`/`aria-checked`）、头像。
- 点击卡片：`game.setHero(id)` + `storage.setLastHero(id)`；卡片与主菜单/大地图角色卡同步（`game.onStateChange` 后刷新）；选完可点返回（回到入口屏）；手机竖/横屏可滚动不遮挡。
- 战斗进行中/暂停中不允许换角色（UI 入口禁用或隐藏）；重开/再战/下一关沿用当前选择。

### 7.4 简报/结算

- **现状（UI-01 后）**：`UI._renderIntro(stageId)` 由 `stage.intro`/`chapter.intro`/波次 Boss/`Z.HEROES` 生成；`UI._fillResult(result)` 按 `stageId/chapterId/heroId` 显示关卡/章节/角色/击败总数/新纪录/解锁提示；胜利且下一关已解锁时显示 `#btnNextStage`（跨章「解锁第X章 · 章名」，同章「下一关 · 关卡名」），无下一关/失败时保持再战/重新挑战主按钮；简报返回与结算「返回大地图」均回大地图。序章 0-1 保留 V0.2 标题/失败/提示文案兼容覆盖；新关卡使用通用/首领模板。
- 简报由 `stage.intro` 数据生成：标题（关卡名）、副题（章节/第几关）、诗句、描述、试炼目标、首领名、基础键位提示、「迎战 / 返回」。序章保留现有文案风格。
- 结算：沿用现有纸页+评级印章；显示关卡名/章节名/角色名；五项数据 + 最高连击；「新纪录」标记；「下一关」按钮（如果存在）+「再战」+「返回大地图」；胜利时若解锁章节/关卡显示提示。
- 最终关 5-3 胜利：显示终局横幅/文案「问心五境 · 全通」；仍可重玩/返回；没有新隐藏关。

### 7.5 设置

- 增加「画质」三选一（流畅/均衡/高清，默认均衡）与「顿帧强度」三选一（标准/减弱/关闭，默认标准）；切换立即生效并写入 `zmxy.settings.v1`。
- 战绩区已改名「本地进度」；按钮「清除本地进度与战绩」→ 第一次点击变为「再次点击 · 确认清除」（3.2s 内有效）→ 第二次调用 `resetProgress`；提示「本地进度已清除 · 设置保留」；不动设置（SAVE-02 已落地）。
- 保存状态：`本地存档可用` / 存储不可用提示 / 写入失败提示 / 未知版本「存档版本不兼容，本次进度不保存」提示；未知版本下清档入口保持可用，清档后解除锁定并可重新保存。`prefers-reduced-motion` 默认仍关震动。

## 8. 边界情况清单（必须写测试）

> 以下 1–12 已由 `tests/progression.mjs` 11 组覆盖（2026-12-27 SAVE-02）；第 11 条“UI 回退”由 `Z.Storage#getResumeStage()` 提供（lastStageId 未解锁时回退首个已解锁关），UI-01 已用于大地图主按钮与焦点；第 12 条暂停/设置/切后台/重复 finish 由组 7 覆盖。UI-01 另在 `tests/worldmap.mjs` 验证 v2 解锁、下一关、跨章解锁、动态简报/结算与返回大地图。证据见 [SAVE-02 材料](../process/materials/2026-12-27-SAVE-02-storage-hardening.md)、[UI-01 材料](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)。

1. 新玩家：仅 `0-1` 可玩；通关前不能选 `1-1`；`0-1` 胜利后 `1-1`、`1-2` 顺序开放。
2. 旧档 `clears=3, bestCombo=40, bestTime=48.1, bestGrade='乙'` → 新进度有 `0-1` 记录且解锁 `1-1`；旧键仍在；刷新不再重复迁移。
3. 旧档 `clears=0` → 新进度无通关记录，不解锁 `1-1`。
4. 新键存在（哪怕空）＋旧键有通关 → **不**从旧键迁移（已清档不被旧档复活）。
5. 新键损坏（JSON、缺字段、未知 stage id、错误类型、`clears` 负数/字符串）→ 合法部分保留，程序不抛错。
6. 未知 version 的存档 → 不加载/不覆盖，提示且本次不保存；清档后可恢复。
7. 存储不可用 → 存档仍可玩，内存会话有效，提示不可用；刷新丢失。
8. 连续胜利：`clears` 累加；`bestTime` 取小、`bestCombo` 取大、`bestGrade` 取高；更差成绩不会覆盖最佳值。
9. 失败：不写任何进度；`clears` 不变；再次挑战可赢。
10. 清除进度：删新键、旧键、备份；内存回落；设置保留；`lastHeroId`/`lastStageId` 回默认；之后刷新不清而重来。
11. `setLastHero('unknown')` 拒绝；存储里未知值回落玄猿；`setStage` 未知 id 拒绝；`lastStageId` 指向未解锁关时 UI 回退。
12. 暂停→设置→关闭回暂停；退出到菜单再进地图状态一致；战后台切回页面不产生双重 `finish` / 双重记录。

## 9. 验收命令与手工步骤

- 自动化：M2 新增 `npm run test:progression`（浏览器内 localStorage、迁移、解锁、清档）；旧 `npm run test:all` 仍通过。
- 手工：清空站点数据 → 主菜单显示无记录 → 电脑端/手机端各走一遍 `0-1 → 1-1 → 1-2`；刷新验证记忆；用 DevTools 写入旧 `zmxy.records.v1` 验证迁移；设置四项切换后刷新；两次点击清档并确认 `0-1` 前状态；查看 `localStorage` 键值符合本文 schema。
- 验收证据写入 [../process/materials/](../process/materials/) 的试玩材料（模板见 [../process/README.md](../process/README.md) 第 6 节）；截图/键值摘要附进 `materials/`。
