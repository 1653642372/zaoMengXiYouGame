# 测试策略、命令与验收矩阵

> 状态：已批准 · 规划中（尚未实现；本文中的新测试是目标）
> 最后更新：2026-12-25
> 关联任务：QLT-01、QLT-02、QLT-10、所有实现任务
> 配套：[performance.md](performance.md)、[../process/README.md](../process/README.md)、[../plans/v1.0-master-plan.md](../plans/v1.0-master-plan.md)

## 1. 测试分层

| 层 | 文件（现状/目标） | 跑什么 | 何时跑 |
| --- | --- | --- | --- |
| 桌面冒烟（现 18 项） | `tests/smoke.mjs` | 界面/设置/战绩、输入、四段连击、技能冷却、无敌帧、波次/Boss 三阶段、结算、暂停/失败重试、PERF-02 闪白/衰减、PERF-04 画质档/DPR | 每个提交/每个任务 DoD |
| 移动端（现 6 项） | `tests/mobile.mjs` | 竖/横屏布局、弹层遮挡、真实触摸按住/连点/跳跃/技能/闪避、暂停继续 | UI/触控改动及里程碑收口 |
| 输入闭环通关（现 1 项） | `tests/playthrough.mjs` | 只通过 `input.setVirtual` 的机器人打通指定关 | 战斗/Boss/数值改动；里程碑与发布 |
| 数据完整性（新） | `tests/content.mjs` | `Z.validateContent()`、id 唯一、引用闭合、15 关/3 角色/5 新 Boss 数量、阶段阈值等 | M2 起每次数据/内容改动 |
| 进度/存档（新） | `tests/progression.mjs` | 新档、解锁链、迁移、损坏/未知版本、清档、最佳成绩合并、设置 | M2 起每次存档/UI 改动 |
| 角色（新） | `tests/heroes.mjs` | 三角色伤害/技能/被动/切换/重置等确定性断言（见 characters.md 6.4） | M3 起每次角色改动 |
| 章节（新；可按规模并入） | `tests/chapters.mjs` | 每关波次、Boss 阶段/招式/破绽、解锁、记录；可参数化跑全部关 | M4–M8 每章 |
| 性能（新，独立） | `tests/perf.mjs` | rAF 帧间隔/长帧/长任务/CPU profile（见 performance.md） | M1 起每次性能相关变更、每章收口、M9；**不默认进 test:all** |

- 2026-12-25（PERF-01 阶段）：已 `npm install`（D 盘项目内 `node_modules`，npm cache `D:\nodejs\node_cache`）并复跑旧测试：**桌面 16/16、移动 6/6、输入闭环 1/1**（46.8s、甲、0 承伤，Windows 本机 headless）；`tests/perf.mjs` 的 3 次基线见 [performance.md](performance.md) 3.4。README 里原先的 macOS 结果是 V0.2 历史记录，未删除。
- 2026-12-25（PERF-02~04 后）：最终复跑 **桌面 18/18、移动 6/6、输入闭环 1/1**（49.8s、甲、最高连击 34、承伤 10）。注意 `test:perf` 是测量工具，不放进 `test:all`；其数据/验收见 performance.md 3.4。
- 测试文件都是 `node --experimental-...` 的脚本？不：当前是不带 loader 的 `node tests/*.mjs`，沿用 `helpers.mjs` 启动 puppeteer-core；新文件也用 `.mjs` 和同一 helper（可扩展，不引新依赖）。
- **新测试不是替换旧测试**。旧断言因数据化必须换 API 时，要保证等价或更强（例如把 `director.phase==='wave1'` 迁到 `director.phase==='wave' && waveIndex===0`，不是删掉）。

### 1.1 计划新增的 npm scripts（M1/M2 随对应任务落地；截至 2026-12-25 仅 `test:perf` 已落地）

```json
"test": "node tests/smoke.mjs",
"test:mobile": "node tests/mobile.mjs",
"test:playthrough": "node tests/playthrough.mjs",
"test:content": "node tests/content.mjs",
"test:progression": "node tests/progression.mjs",
"test:heroes": "node tests/heroes.mjs",
"test:perf": "node tests/perf.mjs",
"test:all": "npm test && npm run test:mobile && npm run test:playthrough && npm run test:content && npm run test:progression && npm run test:heroes"
```

**已落地**：`test:perf`（PERF-01，2026-12-25）。其余 content/progression/heroes 及 `test:all` 扩展待 M2/M3；最终脚本随任务落地调整。`test:chapters` 可另加或按 `--stage` 参数并入 `test:playthrough`。`test:perf` 不放入 `test:all`：硬件相关、耗时长，需单独记录环境。

### 1.2 测试运行环境

- 默认使用本机 Chrome/Edge；`CHROME_PATH` 可覆盖；`node_modules` 由 `npm install` 安装（唯一 devDependency `puppeteer-core`）。
- 目标以 `file://` 直接打开验证（README 方式）；必要时加本地静态服务器复核，但不要把 fetch/服务器变成依赖。
- 键盘模拟/触屏用现有 helpers 的方式（真实 CDP/Pointer 事件），不要用直接改 `player.x/hp` 来假装测输入；**输入闭环 robot 的测试尤其只能发输入**。
- 确定性断言不依赖随机掉落/随机选招：需要时通过夹具设置 `Math.random`、AI 冷却/选招状态；可选 `Math.random` seeded harness。

## 2. 按里程碑的验收矩阵

| 里程碑 | 必须通过 | 另需人工证据 | 明确不做 |
| --- | --- | --- | --- |
| M1 性能 | `npm test`、`test:mobile`、`test:playthrough`；`test:perf` 前后 A/B 3 次；`hitstopScale` 0/1 对照 | 命中闪白/击退/顿帧观感；画质三档截图/记录；CPU profile 摘要 | 不做新内容 |
| M2 内容地基 | 旧三类 + `test:content`、`test:progression`；序章数值/行为等价 | 存档键值/迁移/清档手工验证；大地图/简报/结算走查；手机截图 | 不开放新关卡（数据可先注册但 UI 需测试 fixtures） |
| M3 三角色 | `test:heroes` + 旧全部 + `test:content`；每人通关序章一次 | 选人/切换/HUD/手机/键盘焦点；斗势/龙鳞/潮湿肉眼可读 | 不做角色养成 |
| M4 第一章 | CH1 相关用例、`test:content`；旧全部；该章输入闭环通关；性能场景 A | 两关逐波/巨灵神三阶段（2 阶段 x 2 状态）/移动端/记录 | — |
| M5 第二章 | 同 M4（哪吒 3 阶段） | 同上；斜月三星洞主题 | — |
| M6 第三章 | 同 M4（王灵官 3 阶段） | 同上；天庭主题 | — |
| M7 第四章 | 同 M4（降龙罗汉 3 阶段） | 同上；灵山主题 | — |
| M8 第五章 | 同 M4（广成子 3 阶段） | 同上；玉虚宫主题；终局结算 | — |
| M9 v1.0 | 全部自动化 + `test:perf` 复测 + `test:content`/`progression` | 15 关 × 可用角色至少抽测、手机、性能、归档材料、README/截图 | 不加新功能、不引入新依赖 |

**发布门槛（M9）**：不满足以下任一项不得发 v1.0.0：

- 15 关 + 3 角色的自动/手工验收表齐全；三章以上场景的性能复测无回退。
- `npm run test:all` 通过；`test:perf` 参考机达到 [performance.md](performance.md) 3.3 的目标（或有不达标说明与已接受的降级方案）。
- 每章都有至少一条输入闭环通关证据；没有通过修改数值/位置来作弊。
- 旧存档迁移、损坏档、未知版本都有测试；LocalStorage 不可用不崩溃。
- 文档、状态板、日志、材料、README、发布 zip 收口。

## 3. 必测用例清单

### 3.1 回归基线（必须永远成立，V0.2 既有事实）

- 玄猿对 1 防小妖四段伤害 19/22/28/44；完整一套能击杀 78 血赤尾妖卒。
- 流火棍耗 28 灵、冷却 5s；冷却中/蓝不足不扣蓝、不造成伤害，提示可见。
- 踏云闪避开头 0.22s 对 30 伤攻击返回闪避且气血不变；无敌结束后正常扣血。
- Boss 阶段 60%/30% 转二/三阶段；阶段行为/名称/破绽 +25% 与测试数据一致。
- 胜利写进度，失败不写；刷新保持设置；二次确认清除。
- 暂停 `battleTime` 冻结；页面切后台自动暂停；`battleTime` 继续。
- 现有移动端触控/弹层遮挡/暂停继续全部保留。

### 3.2 M2 数据/存档

- `Z.validateContent()` `ok===true`；3 英雄、6 章、15 关、5 个新 Boss；所有引用闭合；故意破坏某个 type/theme 时 errors 含具体字段（fixture）。
- 序章在新数据结构下：波次、出生点、回息、横幅、Boss 数值与原版一致（对比快照/断言）。
- 进度：新档只开 `0-1`；`0-1` 通关解锁 `1-1`；顺序链直到 `5-3`；不能越级（UI/存储）；`lastStageId` 未解锁回退。
- 旧档迁移：clears 3 / times / grades → 新进度 `0-1`、解锁 `1-1`；clears 0 不迁移；新键已存在不读旧键；旧键保留只读；清档删旧/新/备份。
- 损坏档/未知版本/localStorage 不可用；连续胜利值合并规则；失败不写；重复 finish 不双记。
- 新屏幕：主菜单→大地图→选关→简报→战斗→结算→下一关/返回；Esc/Enter/焦点；锁定关不可进入且可读；手机竖/横屏不穿层。

### 3.3 M3 角色（详见 characters.md 6.4 的 C-* 用例）

- C-XY-01 ~ C-ALL-01 全部；切换角色后攻击表/蓝量/HUD/技能名/存档一致；战斗中不可切；重开/重试保留选择。
- `prepareHit`/`afterHitLanded`/`afterPerfectDodge`/`beforeTakeHit`/`update` 钩子按顺序生效；连续命中/多目标/未命中/暂停/死亡重置的边界。
- 两种被动与 HUD 的可见反馈；旧玄猿回归无变化。

### 3.4 M4–M8 每章

- 波次：三波构成/数量/出生/回息；每波清空才下一波；重开和失败重试清理干净。
- 新敌人：普通/精英的招式命中/预警/受击/掉落；精英破势条；受击硬直/护甲；AI 不卡死/不穿地/不出界。
- Boss：阶段阈值/转场无敌/横幅/阶段名/破绽 1.5s 与 +25%；每个招式至少一个断言（命中判定、预警窗口、单目标一次）；所有阶段可触发。
- 解锁/记录/结算/下一关；最终 Boss 通关文案/终章。
- 每章至少一条 `input.setVirtual` 通关（`--stage=...`）；不靠直接改数值完成。Boss 机器策略可特化，但要说明。
- 性能复测：A 场景 + 该章代表 Boss 场景；新增内容没有引入 filter/shadowBlur 热路径（grep/评审）。
- 手机/焦点/新主题截图。

### 3.5 M9 发布

- 全量自动化 + 三角色 × 五章的人工记录（至少每人每章一次或矩阵内抽样 + 说明）；全部 15 关都有通关/可通关证据。
- 性能最终数据在参考机达标；画质三档/顿帧三档/音效/震动设置持久化。
- 文档与实现一致（链接、数据、schema、状态）；README 截图更新；zip 可解压直接打开。
- 无障碍：焦点顺序、aria、reduced motion 下震动默认关；无控制台 error。

## 4. 手工验收清单

### 4.1 每章/每关（换角色至少跑一次）

1. 大地图锁/解锁状态与存档一致；点击锁定关有可读提示；进入简报→开战流程顺畅。
2. 进入关卡后音乐/主题/关卡名/波次提示正确；HUD 血量/灵力/技能/被动/Boss 名称正确。
3. 每一波按设计出现，波间回息/横幅生效；未清场不进下一波；重新开始清零。
4. 每种敌人至少看/躲一次招式预警；精英破势条/硬直；掉落灵露生效（可多试几次）。
5. Boss 在阈值转阶段：无敌/咆哮/横幅/名称/招式池变化符合表；破绽跪地 1.5s、+25% 伤害可验证（可用伤害数字）。
6. 击杀 Boss：清场→胜利结算；各项数据合理；首通/新纪录/解锁提示；「下一关」正确；再战/返回都正常。
7. 失败：失败页、再战、返回；不写通关。
8. 刷新页面：进度/选角/设置保持；从大地图继续。
9. 手机竖屏/横屏如适用：滚动、点选、按钮可达、不误触底层画布。
10. 关掉音效/震动/调低画质/关顿帧仍可正常通关。

### 4.2 角色（每个）

- 选人卡信息正确；选择后主菜单/大地图/HUD/结算显示同一角色；刷新保持；战斗中不可换。
- 四段连击伤害飘字（对 1 防小妖）符合角色表；技能蓝耗/冷却/提示（蓝不足/冷却中）；闪避无敌与回灵。
- 孙悟空：斗势 pips 增加/满 3/8s 消失/技能消耗；3 层技能更痛；技能未命中不消耗。
- 小白龙：护盾图标/破裂/18s 回充；挡伤害不扣血不进硬直；闪避无敌不耗盾；潮湿标记/移速/增伤；技能本次命中不吃潮湿。
- 死亡/重开/切关后角色状态（斗势/盾/冷却）重置正确。

### 4.3 UI/无障碍/兼容

- Tab/Shift+Tab 能到达新屏幕所有按钮；焦点可见；Esc 返回上一层正确、Enter 触发主按钮；焦点陷阱不泄漏到被遮挡屏幕。
- 新按钮/角色卡有 `aria-label`/`aria-pressed`（或等价）；锁定按钮读得到。
- `prefers-reduced-motion` 默认不震屏；音效开关立即生效；后台自动暂停。
- 1280×720、1920×1080 桌面；手机 390×844 竖屏、844×390 横屏（DevTools 仿真，必要时真机）。安全区域边距不遮挡重要按钮。
- Chrome/Edge 最新稳定；`file://` 直开与 `http://localhost` 都验证一次。无控制台错误。
- README 中的操作表、截图、版本说明更新（M9）。

## 5. 性能测试与普通功能测试的关系

- `test:perf` 记录原始数据，不把“更快”写成 CI 硬断言；A/B 对比必须在**同一机器、同一浏览器版本、同一场景**。
- 功能测试要同时断言“优化没有改变行为”（伤害、无敌帧、冷却、顿帧时长在 `hitstopScale=1` 不变、粒子/音效仍被触发）。
- 每次 M1/M9 运行 `test:perf` 都要把环境/数值写入 [performance.md](performance.md) 3.4 的记录表与 `docs/process/materials/`。

## 6. 失败处理与结果记录

- 测试失败先在 [../process/development-log.md](../process/development-log.md) 记「现象/命令/报错/猜测」，修复前不要动基准/断言；严重问题在 status 标 blocked（写阻塞条件）。
- 修好后复跑全套相关测试并把结果写入任务卡/日志（通过数量 + 命令）。
- 手工结果用 [../process/templates/playtest.md](../process/templates/playtest.md) 写材料；性能用 [../process/templates/measurement.md](../process/templates/measurement.md)。
- 不允许删除/跳过旧测试来过关；若测试本身有 bug，先写 ADR/日志说明并同时改文档。

## 7. 完成的定义（DoD，摘要）

一个任务只有满足以下全部条件才可在 [../plans/status.md](../plans/status.md) 标 `done`：

1. 代码/数据/美术按任务卡与设计文档完成，且未引入外部依赖/构建依赖。
2. 对应自动化测试通过；影响旧行为的，旧测试等价迁移并全过；无想要的 console error。
3. 必要的桌面/手机/键盘人工验收完成，结果记录。
4. 若触及性能（任何命中/粒子/绘制/主循环/新章节内容），有 `test:perf` 或性能复测记录并达标/写出残余风险。
5. 文档同步：schema/设计/README/架构视情况更新；开发日志有记录；状态板更新；材料归档。
6. 交接信息清楚：分支、验证命令、未完成事项/已知问题（若任务没做完不得标 done，按 blocked/doing 交接）。

详见 [../process/README.md](../process/README.md)。

## 8. 变更记录

- 2026-12-25：创建测试策略与验收矩阵；列明新增测试/命令/里程碑门槛/手工清单/DoD。
- 2026-12-25：`tests/perf.mjs` + `test:perf` 落地（PERF-01）；旧 smoke/mobile/playthrough 在 Windows 本机复跑 16/6/1 全过；补充基线引用。
- 2026-12-25：PERF-02 闪白/衰减、PERF-04 画质/DPR 回归组加入 smoke（16→18 项）；PERF-02~04 最终复跑 18/6/1 全过。
