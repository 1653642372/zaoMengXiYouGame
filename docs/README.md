# 《造梦西游》开发文档索引

> 状态：V1.0「三界问心」规划已批准；M0 文档完成，**M1 执行中：PERF-01 基线完成；PERF-02~04 实现完成但性能验收目标未达（review）；下一步 PERF-05 + 继续优化残余 30fps**
> 当前可玩的版本：V0.2 战斗升级（只有「玄猿 / 落霞谷」）
> 最后更新：2026-12-25

本目录是后续协作的唯一文档入口。代码里已经存在的能力以 V0.2 为准；标着「规划 / 尚未实现」的内容属于 V1.0，不要把它当成现有功能来测试或宣传。

> **硬性要求：开工前必读 [AGENTS.md](../AGENTS.md)**。任何任务/子目标完成后必须同步更新状态板、开发日志、材料与相关文档；下载/依赖/缓存不得放 C 盘，统一放 D 盘。

## 先读什么

| 顺序 | 文档 | 用途 |
| --- | --- | --- |
| 1 | [GDD.md](GDD.md) | 游戏是什么、V1.0 要做成什么样、范围边界 |
| 2 | [design/characters.md](design/characters.md) | 三个角色：定位、数值、技能、被动、验收 |
| 3 | [design/chapters.md](design/chapters.md) | 六章十五关、敌人与五个 Boss 的完整设计 |
| 4 | [design/progression-save.md](design/progression-save.md) | 解锁、成绩、进度存档与设置 |
| 5 | [tech/architecture.md](tech/architecture.md) | 从 V0.2 硬编码到数据驱动内容包的改造方案 |
| 6 | [tech/data-schema.md](tech/data-schema.md) | 数据字段与校验规则（写代码前先看） |
| 7 | [tech/performance.md](tech/performance.md) | 卡顿排查证据、测量方法、优化验收线 |
| 8 | [tech/testing.md](tech/testing.md) | 测试命令、手工验收清单与完成定义 |
| 9 | [plans/v1.0-master-plan.md](plans/v1.0-master-plan.md) | 里程碑、任务卡、依赖、估时、发布门槛 |
| 10 | [process/README.md](process/README.md) | 接任务、分支、评审、交接到归档的协作流程 |

每天开始工作前先看 [plans/status.md](plans/status.md) 与 [process/development-log.md](process/development-log.md)，比读整份计划更快。

## 文档地图

```text
docs/
├── README.md                         本索引
├── GDD.md                            游戏设计总纲
├── design/
│   ├── characters.md                 三角色完整设计
│   ├── chapters.md                   六章十五关 + 敌人/Boss 设计
│   └── progression-save.md           进度、解锁、存档与设置
├── tech/
│   ├── architecture.md               目标架构、注册表、数据流、API
│   ├── data-schema.md                数据 schema 与校验规则
│   ├── performance.md                性能审计、测量协议、优化任务
│   └── testing.md                    测试策略、命令与验收矩阵
├── plans/
│   ├── v1.0-master-plan.md           总计划与任务卡
│   └── status.md                     唯一进度看板
├── process/
│   ├── README.md                     协作流程
│   ├── development-log.md            按日期记录
│   ├── decisions.md                  ADR 决策记录
│   ├── templates/                    任务卡/交接/测量/试玩模板
│   └── materials/                    实测、试玩、审计等原始材料
└── screenshots/                      README 使用的 V0.2 实机截图
```

## 当前状态一句话

V0.2 的落霞谷（三阵 + 赤魇妖王）已可玩，桌面/移动端测试记录见根 [README.md](../README.md)。V1.0 的计划是：**先解决命中卡顿 → 内容数据化与存档 → 孙悟空/小白龙 → 花果山 → 斜月三星洞 → 天庭 → 灵山 → 玉虚宫 → 发布**。截至 2026-12-25：**M0 文档完成；M1 的 PERF-01 基线完成，PERF-02 去 filter+闪白衰减、PERF-03 粒子贴图化、PERF-04 画质/DPR/缓存实现与回归完成，但性能验收目标未达 → 三项均留 review**。命中场景 A 的中位 p95 从 **1028.29ms → 50.1ms**（longtask 3→0；命中数 4→48），但 **50.1ms 仍高于 20ms 目标，残余基础战斗 ~30fps**。`npm run test:all` 复跑 **18/18、6/6、1/1 全过**（Windows 2026-12-25）。下一步 PERF-05 + 继续优化残余；所有细节和原始数据见 [performance.md](tech/performance.md) 与 `process/materials/`。

## 文档规范

- 每份文档标题下的元信息写清「状态 / 最后更新 / 关联任务」。状态用：`草案` → `已批准` → `实现中` → `已实现` → `已废弃`。
- 目标内容与已实现内容分开写。**未实测的数值不得写成测试结论**；设计初值注明「初版，可调参」。
- 数值只认数据文件（见 [tech/architecture.md](tech/architecture.md) 的 `js/content/` 规划）。文档与数据冲突时，先在 [process/decisions.md](process/decisions.md) 记录决定，再同时改文档与数据。
- 文件互链用相对路径；任务用 `PERF-01`、`CH1-02` 这类 ID 交叉引用。
- 不把聊天记录、临时截图散落在根目录。开发材料按 `docs/process/materials/YYYY-MM-DD-<task>-<topic>.md` 归档，见 [process/README.md](process/README.md)。
- 文档不是一次性交付物：每个任务完成的 Definition of Done 里包含「更新相关文档 + 日志 + 状态板」。

## 开始一项任务

1. 在 [plans/status.md](plans/status.md) 找 `todo` 且没有被阻塞的任务；看它的任务卡（master-plan）与关联设计/ADR。
2. 把状态改 `doing`，填负责人、日期、分支；有疑问先记到开发日志，不要默默改设计。
3. 按验收清单实现并验证；有设计/架构变化先写 ADR。
4. 完成时：测试结果 → 手工验收 → 测量材料 → 更新状态为 `done` → 写日志/交接。
5. 做不完就把「已完成 / 未完成 / 下一步 / 坑」写进交接模板（[process/templates/handoff.md](process/templates/handoff.md)），让下一个人不用问聊天记录。

## 版本与里程碑

| 里程碑 | 版本 | 主题 |
| --- | --- | --- |
| M0 | — | 文档基线（本次） |
| M1 | v0.2.1 | 命中卡顿优化 |
| M2 | v0.3.0 | 数据地基、存档、大地图流程 |
| M3 | v0.4.0 | 三角色：玄猿 / 孙悟空 / 小白龙 |
| M4 | v0.5.0 | 第一章 花果山 |
| M5 | v0.6.0 | 第二章 斜月三星洞 |
| M6 | v0.7.0 | 第三章 天庭 |
| M7 | v0.8.0 | 第四章 灵山 |
| M8 | v0.9.0 | 第五章 玉虚宫 |
| M9 | v1.0.0 | 全量回归、打磨、发布 |

详细任务、依赖与退出条件见 [plans/v1.0-master-plan.md](plans/v1.0-master-plan.md)。

## 变更记录

- 2026-12-25：建立文档集；批准 V1.0「三界问心」方向（性能优先、三角色、五章十五关）；未改运行时代码。
- 2026-12-25：新增 [AGENTS.md](../AGENTS.md) 硬性要求（进度同步、D 盘下载、DoD）；完成 PERF-01 性能基线工具/数据；状态更新为 M1 执行中。
- 2026-12-25：PERF-02 去 filter+闪白衰减（单独未达目标）、PERF-03 粒子/环/裂缝缓存贴图化（A p95→50.1ms、longtask 0）、PERF-04 画质档/DPR/缓存（功能+18 项 smoke 通过，p95 目标未达→review）；增加 `--quality` perf 参数；下一步 PERF-05 + 残余 30fps 优化。
