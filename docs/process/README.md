# 开发过程与协作规范

> 状态：生效（2026-12-25）；2026-12-26 精简（模板并入本文件）
> 关联：[计划](../plans/v1.0-master-plan.md)、[进度](../plans/status.md)、[测试](../tech/testing.md)、[日志](development-log.md)、[决策](decisions.md)

目标：只读仓库就能知道**下一步做什么、怎么做、做完怎么证明、怎么交接**。不依赖聊天记录，也不为同一个信息维护多份文档。

## 0. 硬性要求（与 [AGENTS.md](../../AGENTS.md) 同步，不可省略）

- 任何任务/子目标/里程碑完成、暂停或阻塞后，必须更新：`docs/plans/status.md` → 顶部追加 `docs/process/development-log.md` → 证据进 `docs/process/materials/` → 同步相关设计/schema/性能表/ADR/计划当前状态。**没更新 = 未完成，不得标 `done`。**
- 下一位协作者只读 status + 最新日志 + 材料即可接手。未提交的工作区要在 status/日志写明。
- 下载、依赖、缓存、临时文件只放 **D 盘**；本机 npm cache 已是 `D:\nodejs\node_cache`；临时目录用仓库内 `.tmp/`（gitignore），不要用 C 盘 `%TEMP%`。
- 不删旧测试换通过、不改 V0.2 数值手感、不引外部运行时依赖/构建步骤；性能结论必须有同机 A/B 原始数据。

## 1. 角色与任务生命周期

角色可由同一人兼任：任务负责人（认领/实现/验证/记录）、评审人（差异/证据/复现步骤）、里程碑负责人（退出条件/全量回归/归档）、文档维护（链接/一致性）。

`todo → doing → review → done`，阻塞时 `blocked` 并写清阻塞条件与解除方式。

1. 在 [status.md](../plans/status.md) 选依赖已满足的任务，读其 master-plan 任务卡及相关设计/ADR/schema。
2. 改 `doing`，填负责人/分支；实现前写最小验收计划。行为改变先写/改测试。
3. 验证：按任务卡验收 + [testing.md](../tech/testing.md) 跑测试；UI 改动手动看桌面/手机；性能相关跑 `test:perf`。
4. 收口：更新 status、追加日志、交材料、同步文档；`done` 必须带验证命令/数量与证据链接。`notice`：未达成验收的实现留 `review`，不要写 `done`。
5. 做不完要交接：把分支/状态/已完成/复现步骤/坑/下一步写进下面“交接模板”并放日志或材料。

## 2. 分支、提交与评审

- **分支约定（2026-12-27 用户指定）**：直接在 `main` 开发并提交，不再新建特性分支；提交前先同步 `origin/main`。提交：`<type>(<scope>): <summary> [TASK-ID]`；一个提交聚焦一件事，代码与记录一起提交。
- 提交信息带任务 ID；不提交 `node_modules/`、临时截图、大 profile 原文件（先压缩/只留摘要）。
- **提交/推送前先同步远端**：`git fetch origin` 后 `git pull --rebase`（或 merge）对齐 `origin/main`，有冲突先解决；不强推覆盖远端。网络不通时先确认远端 HEAD 与本地基线一致，并在日志说明。
- 评审五问：是否对得上任务/设计/ADR？测试过且旧断言等价或更强？手工验收做了吗？性能有前后数据且无热路径 `ctx.filter`/逐粒子 `shadowBlur` 吗？文档/status/log 更新了吗？

## 3. 文档与记录约定（避免臃肿）

- **一个主题只有一个来源**：进度只认 `status.md`；任务/依赖/退出条件在 master-plan；历史在开发日志；决策在 ADR；计时与数值只认测试与数据文件；其他文档链接它，不复制。
- 开工先读 [docs/README.md](../README.md)，日常只看 [status.md](../plans/status.md) + 最新日志。**不要通读全部设计文档才开始改代码**，按任务查。
- 新增文档前先问“能否并入现有文档/链接它”。不为一次性报告、重复模板、过时审计单独建文件；结论并入 performance/testing/decisions 即可。长期维护的文档才独立成文件。
- 设计文档是意图，数据文件是数值唯一真相，测试是事实；冲突时先修文档/数据。schema/API/文件结构改动先改 [data-schema.md](../tech/data-schema.md)/[architecture.md](../tech/architecture.md) 并加 ADR。
- 未实测不写“已优化/已通过”。`status.md` 标 `review` 的实现仍不算完成。
- 开发日志是只追加历史，旧记录的上下文不因后来精简而改写；清理旧文件要在最新日志说明。

## 4. 材料归档

放 `docs/process/materials/`，名字 `YYYY-MM-DD-<task-id>-<topic>.md`；原始 JSON/profile/截图同名附上。例：`2026-12-26-PERF-05-hitstop.md` + `.json`。

- 性能：环境、命令、场景、p50/p95/p99、>50ms 帧数、longtask、profile top、结论、下一步（模板见下）。
- 试玩：构建、设备、角色/关卡、步骤、结果/问题分级、手感/平衡、截图（模板见下）。
- 数值调参：改前/改后、原因、试玩结论；截图：正式 README 图在 `docs/screenshots/`，过程证据随材料放。
- 证据最小要求：性能有数值与原始文件；手工有设备/步骤/结果；UI 有截图或可复现步骤。

## 5. 常见事件

| 情况 | 做法 |
| --- | --- |
| 设计漏洞/更好方案 | 先写 ADR（Proposed）→ 更新设计和任务卡 → 再实现 |
| 测试失败 | 日志记现象/命令/错误/猜测；找根因，不改测试硬过；修复后复跑 |
| 需要新依赖/工具 | 默认拒绝；确有必要写 ADR，运行时依赖始终禁止，下载只放 D 盘 |
| 估时超支 | 缩小范围/拆任务，不降验收；状态标 blocked/说明 |
| 文档与代码不一致 | 先修文档/数据再改代码，并记日志 |
| 任务未完成要离开 | 写“交接模板”，状态 `doing`/`blocked` |

## 6. 内联模板（2026-12-26 起不再拆成独立模板文件）

**任务卡（简要）**：`ID / 里程碑 / 规模 / 负责人 / 状态 / 依赖 / 关联文档`；`目标与非目标`；`涉及文件`；`实现要点`；`验收清单（可勾选）`；`测试命令`；`实测结果与材料`。

**交接**：`日期 / 任务 ID / 状态 / 分支与提交 / 一句话进度 / 怎么跑 / 已完成与已验证 / 未完成与下一步 / 关键决定与坑 / 证据链接`。

**性能测量**：`日期 / 任务 / commit / OS/CPU/GPU/Chrome/headed/DPR/quality / 场景与夹具 / 命令 / p50 p95 p99 max / >50ms 帧数与 longtask / profile top / 结论与是否达标 / 残余与下一步 / 原始文件链接`。

**试玩**：`日期 / 构建 / 设备/浏览器/输入方式/视口 / 角色与关卡 / 步骤 / 结果（通关/用时/评级/承伤） / 问题列表（严重度） / 手感与平衡 / 截图与复现 / 下一步`。

## 7. 入口与变更

- [../README.md](../README.md) · [../plans/status.md](../plans/status.md) · [../plans/v1.0-master-plan.md](../plans/v1.0-master-plan.md) · [development-log.md](development-log.md) · [decisions.md](decisions.md) · [materials/](materials/)
- 变更：2026-12-25 建立；**2026-12-26 DOC-06** 将 4 个模板合并到第 6 节、精简协作/索引/设计/测试/性能文档；删除独立模板目录与过时 v0.2 审计（结论已在 performance/testing/log）。
