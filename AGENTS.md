# AGENTS.md — 项目硬性要求（所有协作者必读）

本文件是仓库级强制规则。任何人（包括 AI 编程助手）在本仓库开始工作前都必须先读本文件；它与 `docs/process/README.md`、`docs/tech/testing.md` 的 Definition of Done 一起生效。**没做到 = 任务没有完成，不得在回复/日志/状态里宣称完成。**

## 1. 开工前

1. 读 [docs/README.md](docs/README.md)（文档导航），再读 [docs/plans/status.md](docs/plans/status.md)（**唯一进度真相**）与 [docs/process/README.md](docs/process/README.md)。
2. 从 `status.md` 选一个依赖已满足的 `todo` 任务（不要跳过里程碑顺序；当前下一项以 status 为准），把状态改 `doing`，填负责人/分支。
3. 读该任务的 master-plan 任务卡、相关设计（`docs/design/*`）、schema（`docs/tech/data-schema.md`）、ADR（`docs/process/decisions.md`）与性能约束。
4. 不确定就写日志/问负责人；不要默默改设计、范围或验收标准。

## 2. 【硬性】每一步完成/暂停后必须更新进度记录

**任何**任务、子目标、里程碑、开发步骤完成之后（以及暂停/阻塞/调参时），必须**同时**完成下列更新，否则不得声称“完成”/把状态标 `done`：

1. **`docs/plans/status.md`**：把对应任务改 `done`（或 `doing`/`blocked`/`review`），填负责人、分支/提交（未提交写明“未提交”）、验证/材料链接。它是唯一进度看板，不要另建第二份。
2. **`docs/process/development-log.md`**：最上方追加一条日志：日期、任务 ID、一句话结论、做了什么、改动文件、验证命令/结果、材料链接、未完成/风险、下一步。日志不是可选项。
3. **`docs/process/materials/`**：把本次证据按 `YYYY-MM-DD-<task-id>-<topic>.md` 归档（性能/试玩等模板见 `docs/process/README.md` 第 6 节；原始 JSON/profile/截图同名附上）。没有实测材料就不能写“已优化/已通过”。
4. **相关文档同步**：数值/关卡/角色改动回写 `docs/design/*.md`；schema/接口/文件结构改动回写 `docs/tech/data-schema.md` / `architecture.md`；性能数据回写 `docs/tech/performance.md` 的记录表；新决定写 `docs/process/decisions.md`（ADR）；并更新 master-plan 的「当前状态/下一步」。
5. **提交/交接**：同任务改动与上述记录一起提交（提交信息带任务 ID）；若暂未提交，必须在日志/status 里标明“工作区未提交”。如果任务没做完要离开，按 `docs/process/README.md` 第 6 节的交接模板写清分支、已完成、复现方式、坑、下一步；状态保持 `doing` 或 `blocked`。
6. **提交前先同步远端代码**：每次提交/推送前先 `git fetch origin`，并用 `git pull --rebase`（或 merge）把本地 `main` 对齐 `origin/main`；有冲突先解决再提交/推送，不强推覆盖远端。网络不通时先确认远端 HEAD 与本地基线一致并在日志说明。

> **分支约定（2026-12-27 用户指定）**：直接在 `main` 分支开发并提交，不再新建特性分支；提交前仍按第 6 条同步 `origin/main`。

**判断标准：下一位协作者只读 `status.md` + 最新日志 + 材料，就能知道做到哪、怎么复现、下一步做什么。做不到就不算完成。**

## 3. 【硬性】下载、依赖、缓存只放 D 盘

- **不允许把任何下载内容（npm 依赖、浏览器/工具、包、模型、压缩包、生成的大文件）放到 C 盘。**
- 工作区在 D 盘（`D:\vibeCode\zaomengxiyou\zaoMengXiYouGame`）；依赖放项目内 `node_modules/`（D 盘，已 gitignore），不要全局安装到 C。
- 已确认本机 npm cache：`D:\nodejs\node_cache`；执行 `npm install` 前后都要检查 `npm config get cache` 指向 D 盘。如果发现 npm/工具会写 C，先停止并把缓存/下载路径改到 D（记录到日志/ADR），再继续。
- **不得使用** `%TEMP%`/`%TMP%`（当前 C 盘）落项目相关文件（包括 Chrome profile、性能原始文件、截图）。本项目脚本的临时目录用仓库内 `.tmp/`（D 盘，已在 `.gitignore`）；`tests/perf.mjs` 已把 Chrome `userDataDir` 指向 `.tmp/perf` 并在运行后清理。
- 如果在 C 盘误写了临时材料：及时移到 D 盘或删除，并在日志说明。不要删除与本项目无关的用户文件。

## 4. 工程硬约束

- 纯原生 HTML/CSS/JS（`index.html` + `window.ZMXY` 命名空间 + 传统 script 标签）；**不引入**打包器、框架、ES Module、fetch、第三方运行时库或外部美术/音频。
- 保持 `file://` 双击可直接运行；不启用网络/接口；声音用 Web Audio 合成、画面用 Canvas 2D 程序化绘制。
- 逻辑层不读 DOM；不改 V0.2 玄猿/落霞谷的既有数值与手感（回归基线见 `docs/design/characters.md`）；调参必须同时改数据文件+设计文档+日志。
- 不删除/跳过旧测试来“变绿”；旧断言因 schema 迁移必须等价或更强；新增行为必须有断言/复现步骤。
- 热路径性能红线（见 `docs/tech/performance.md`）：禁止逐帧 `ctx.filter`、逐粒子 `shadowBlur`/渐变/大离屏画布。任何性能声明必须有同机 A/B 原始数据；带入新的卡顿或没有记录不得合入。
- 数据/接口/文件结构改变先改 `docs/tech/data-schema.md` / `architecture.md`，重大决定加 ADR；测试与实现同时更新。
- 不擅自跳过里程碑或塞入范围外功能（“Later 列表”见 `decisions.md`）。

## 5. 验证与 Definition of Done（摘要）

在 `status.md` 标 `done` 前必须：

- [ ] 任务卡/设计的验收项逐条满足；相关自动化测试通过（当前：`npm test`、`npm run test:mobile`、`npm run test:playthrough`；性能工具：`npm run test:perf -- --runs=3 ...`；M2 起新增 content/progression/heroes 等）。
- [ ] 需要的手工验收完成（桌面/手机/键盘/无障碍；UI 截图或复现步骤；试玩记录）。
- [ ] 性能相关改动有同机基线/优化后记录（`test:perf` 原始 JSON + 摘要），达到 `performance.md` 目标或明确记录残余风险；`npm run test:perf` 的参数/场景说明见 `tests/perf.mjs` 头注释。
- [ ] `docs/plans/status.md`、`docs/process/development-log.md`、`docs/process/materials/...` 与相关设计/技术文档全部更新。
- [ ] 无未解释的 console error；没有引入外部依赖；没有往 C 盘下载/落文件。

## 6. 当前入口

- 文档索引：`docs/README.md` · 总计划：`docs/plans/v1.0-master-plan.md` · 进度：`docs/plans/status.md`
- 协作流程：`docs/process/README.md` · 日志：`docs/process/development-log.md` · 决策：`docs/process/decisions.md`
- 性能：`docs/tech/performance.md` · 测试：`docs/tech/testing.md` · 架构：`docs/tech/architecture.md` · schema：`docs/tech/data-schema.md`

> 当前进度以 `status.md` 为准（本文件不重复硬编码状态）。最后更新：2026-12-31（M1 已收口；M2 内容地基完成；M3 CHAR-01~05/QLT-02 与 M4 第一章 CH1-01~05 均已推送 `origin/main`；M5 CH2-01~05 完成（CH2-01~04 已推送 `origin/main` `07b016e`；CH2-05 已推送 `origin/main` `5266472`（代码/测试 `0b37566`，自动通关/移动端/性能记录完成））；CH3-01 第三章天庭数据/文案切片完成并已推送 `origin/main` `226dc12`（代码/测试 `abe066b`；3-1 可进、3-2/3-3 顺序解锁）；CH3-02 南天兵/御剑仙官/金甲天将正式 AI、预警、飞剑弹道与专属美术完成并已推送 `origin/main` `af87d84`（代码/测试 `e0164ca`）；STORY-01 序章关卡内剧情对话与立绘遮挡修复已合入并推送 `origin/main` `8631d09`；下一步 M6 CH3-03 王灵官 3 阶段 Boss）。
