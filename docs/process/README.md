# 开发过程与协作规范

> 状态：生效（2026-12-25 起）
> 关联：[计划与任务卡](../plans/v1.0-master-plan.md)、[进度看板](../plans/status.md)、[测试](../tech/testing.md)、[日志](development-log.md)、[决策](decisions.md)、[模板](templates/)

目标：任何一位协作者只读仓库，就能知道**接下来做什么、怎么做、做完怎么证明、怎么交接**。不依赖聊天记录。

## 0. 硬性要求（与 [AGENTS.md](../../AGENTS.md) 同步，不可省略）

- **每一步都要留痕**：任何任务/子目标/里程碑完成、暂停或阻塞后，必须更新 `docs/plans/status.md` → 在 `docs/process/development-log.md` 最上方追加日志 → 把证据存入 `docs/process/materials/` → 同步受影响的 `docs/design/*`、`docs/tech/*`、master-plan「当前状态」与 ADR。**未完成这些更新 = 任务未完成，不得标 done / 不得宣称完成。**
- **下一位协作者只读 status + 最新日志 + 材料就能接手**；未提交的工作区要在 status/日志里写明「未提交」。
- **下载/依赖/缓存只放 D 盘**：本机 npm cache 已是 `D:\nodejs\node_cache`；临时文件放仓库内 `.tmp/`（D 盘、gitignore），不要用 C 盘 `%TEMP%`。不放 C 盘任何下载物。
- 不删旧测试换通过、不引外部依赖/构建步骤、不改既有数值手感；性能改动必须有同机 A/B 原始数据。详见 AGENTS.md 第 2–5 节。

## 1. 角色（可由同一人兼任）

| 角色 | 职责 |
| --- | --- |
| 任务负责人 | 认领任务、实现/验证、更新状态与日志、按模板交接 |
| 评审人 | 看差异与测试证据、检查复现步骤、确认文档同步（同一个人时可自查清单） |
| 里程碑负责人 | 收口：核对退出条件、跑全量测试、归档材料、维护 status 与发布清单 |
| 文档维护 | 保证文档互链、数值与数据一致；任何 schema/设计改动先改文档 |

## 2. 任务生命周期

```
todo → doing → review → done
                ↘ blocked（写清阻塞条件 + 谁/什么能解除）
```

1. **选任务**：在 [status.md](../plans/status.md) 找 `todo` 且依赖已满足的任务；读它的任务卡（[master-plan](../plans/v1.0-master-plan.md)）及关联设计/ADR/schema。
2. **认领**：把状态改 `doing`，填负责人、日期、分支名（如已建）；有疑问先写日志/问里程碑负责人，不要默默改设计。
3. **开工前检查**：需要哪些文件/接口？有没有相关 ADR 或性能红线？需要更新 schema 吗？写一个最小验收计划（可以是任务卡下面的两条 bullet）。
4. **实现**：小步提交；行为改变先写/改测试；不删除旧断言换通过。跨公共接口的修改先合入并跑全量回归再继续下游。
5. **验证**：按任务卡的验收 + [testing.md](../tech/testing.md) 跑测试；UI 改动手动桌面/手机；性能相关跑 `test:perf` 并记数据。
6. **收口**：更新 `status.md` 为 `review`（或直接 `done`，视是否有评审人）→ 评审 → `done`；追加日志；更新设计/schema/README/架构；交材料；如未完成写交接。
7. **交接**：把分支、提交、已验证/未验证、坑、下一步放进 [templates/handoff.md](templates/handoff.md) 的材料或日志；不要只说“做完了，详见代码”。

### 状态与证据

- `done` 必须带：验证命令/测试数量、日志条目链接、必要的测量/试玩材料链接、关联文档。
- `blocked` 必须带：阻塞条件、已尝试的方案、需要谁/什么解除。
- 标注 `done` 的任务若后来被回归打破，里程碑负责人把对应任务改回 `doing`/新开 bug 任务卡，并在日志说明。

## 3. 分支、提交与评审

- 分支：`feat/<task-id>-<slug>`、`fix/<task-id>-<slug>`、`docs/<task-id>-<slug>`、`perf/<task-id>-<slug>`；例：`perf/PERF-02-hitflash`、`feat/CH2-03-nezha`。
- 提交：`<type>(<scope>): <summary> [TASK-ID]`，例：`perf(fx): replace hit filter with cached flash [PERF-02]`；一个提交聚焦一件事；文档可随代码同提交。
- 不提交 `node_modules/`、临时截图、大 profile 原文件（大文件先压缩或只提交摘要）；遵循 `.gitignore`。
- 评审清单（= PR 描述里可复制的 5 条）：
  - [ ] 对应任务 ID 与设计文档/ADR，无任务外范围膨胀。
  - [ ] 测试通过（列出命令/数量）；新增/迁移断言等价或更强。
  - [ ] 手动验证（桌面/手机/键盘/无障碍按需）与截图/材料。
  - [ ] 性能：若触及命中/粒子/绘制/主循环/新章节内容，有前后测量记录；无热路径 `ctx.filter`/逐粒子 `shadowBlur`。
  - [ ] 文档同步：schema/设计/架构/README 视情况；status/log 更新；无外部依赖。

## 4. 文档同步规则

- 文档分层与链接见 [docs/README.md](../README.md)。**设计文档是意图，数据文件是数值唯一真相，测试是事实**；三者冲突时先停手修文档/数据再继续。
- 改数值：同时改 `js/content/*.js`（或类配置）与相关设计文档对应表格；在日志写原因/改前改后/试玩结论。
- 改 schema/API/文件路径：先改 [data-schema.md](../tech/data-schema.md)/[architecture.md](../tech/architecture.md)，在 [decisions.md](decisions.md) 加 ADR（如影响架构），同步测试；禁止悄悄改。
- 每次任务完成追加 [development-log.md](development-log.md)（模板在文件顶部，最新在上）。
- 决定记录用 `ADR-XXXX` 递增编号；写清背景、选项、结论、影响/回滚。
- 里程碑收口更新 [status.md](../plans/status.md)、master-plan 的完成情况（仅说明/不手改状态）、README 的截图/结论。
- 不写未验证的“已完成/已优化”；未实测就写 `待验证` 或不计入结论。

## 5. 材料归档（开发过程材料）

所有可复核材料进 `docs/process/materials/`，文件名 `YYYY-MM-DD-<task-id>-<topic>.md`；原始数据可同名 `.json`/`.cpuprofile`/截图。例：

```text
docs/process/materials/2026-12-26-PERF-01-baseline.md
docs/process/materials/2026-12-26-PERF-01-baseline.json
docs/process/materials/2026-12-28-CH1-05-playtest.md
docs/process/materials/2026-12-28-CH1-05-boss-perf.md
```

- 性能：用 [templates/measurement.md](templates/measurement.md)（环境/命令/场景/p50/p95/p99/长帧/profile top/结论/下一步）。
- 试玩/手工验收：用 [templates/playtest.md](templates/playtest.md)（构建/设备/角色/关卡/结果/问题分级/感觉与平衡/证据）。
- 任务/交接：用 [templates/task.md](templates/task.md)、[templates/handoff.md](templates/handoff.md)（临时任务卡也可在 master-plan 对应条目下展开）。
- 截图：正式 README 截图在 `docs/screenshots/`；过程截图随材料或 `materials/` 下子目录，文件名带日期/任务。不要往根目录放图。
- 证据最小要求：性能有数值与原始文件；手工有设备/步骤/结果；数值有改前改后；UI 有截图或可复现步骤。

## 6. 每日/每里程碑节奏

- **每天结束（或每完成一个任务）**：status 状态准确；日志追加一条；产生临时发现就写下来（哪怕还没结论）。
- **里程碑开始**：读退出条件；把任务分派到 status；确认上一个里程碑遗留风险已处理。
- **里程碑收口**：对照 master-plan 退出条件 → 跑 `test:all` + 按需 `test:perf` → 手工矩阵 → 材料归档 → 更新文档/README（需要时）→ status 全行归位 → 写里程碑日志（做成了什么、数据、遗留问题、下一里程碑）。
- **每个季度式自查**：本轮任务卡中未覆盖的新想法写入 decisions 的「Later」列表，不插队当前里程碑。

## 7. 常见事件处理

| 情况 | 做法 |
| --- | --- |
| 发现设计有漏洞/更好方案 | 停手 → 在 decisions 写 ADR（Proposed）→ 更新相关设计/任务卡 → 通知里程碑负责人 → 再实现 |
| 测试失败 | 在日志记现象/命令/错误/猜测；按 systematic debugging 思路找根因；不要改测试硬过；修复后复跑 |
| 需要新依赖/新工具 | 默认拒绝（项目约束）；确有必要写 ADR 说明替代方案与影响；运行时依赖始终禁止 |
| 估时明显超支 | 先缩小范围/拆任务，不降验收；在 status 标 blocked/说明，里程碑负责人决定是否顺延 |
| 任务做一半要离开 | 填 handoff 模板（分支/状态/已完成/复现/坑/下一步），状态改为 doing 并注明已交接；必要时改为 blocked |
| 文档与代码不一致 | 以设计文档+数据为准，修代码；如果数据/设计与新决定不同，先写 ADR 改文档再改数据 |
| 进度/存档被用户清空 | 看 progression-save 第 5 节；不清旧键以外的设置；不要重置用户设置 |

## 8. 模板与链接

- 任务卡：[templates/task.md](templates/task.md)
- 交接：[templates/handoff.md](templates/handoff.md)
- 性能测量：[templates/measurement.md](templates/measurement.md)
- 试玩记录：[templates/playtest.md](templates/playtest.md)
- 日志：[development-log.md](development-log.md) · 决策：[decisions.md](decisions.md) · 材料：[materials/](materials/)
- 当前状态：[../plans/status.md](../plans/status.md) · 总计划：[../plans/v1.0-master-plan.md](../plans/v1.0-master-plan.md)

## 9. 变更记录

- 2026-12-25：建立协作流程、状态流转、评审/DoD 摘要、材料命名与模板。
