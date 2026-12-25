# 开发日志

> 规范：**最新条目在最上方**；每次任务完成/发现重要问题/调参/决策都追加一条。
> 每条写：日期、任务 ID、一句话结论、做了什么、改了哪些文件、验证命令/结果、未完成/风险、下一步/材料链接。
> 材料按 [README.md](README.md) 第 5 节归档；未实测不写“已优化/已通过”。
> 模板（可复制）：

```text
### YYYY-MM-DD · TASK-ID · 一句话结论
- 做了什么：
- 改动文件：
- 验证（命令/结果）：
- 数据/材料：
- 未完成 / 风险：
- 下一步：
```

---

### 2026-12-25 · PERF-01 · 性能基线工具落地，首次测得命中场景 p95≈1.03s（优化前）

- 提交 / 推送：`87b1af9 perf(PERF-01): 新增性能基线工具与进度同步硬性要求` → `origin/main`（GitHub 已推送成功，2026-12-25；本地 DNS 对 github.com 的解析不可达，使用 GitHub IP 20.205.243.166 + 仓库 `.tmp` 的临时 CONNECT 隧道完成测试/推送，结束后隧道与临时文件已清理）

- 做了什么：新增 `tests/perf.mjs`（puppeteer-core；固定 Math.random 种子 20261225；场景 A 命中密集 / B Boss 高压 / C-menu / C-battle；rAF 帧间隔 p50/p95/p99、>50ms 帧数、longtask、CDP 指标、WebGL renderer、命中数；`--profile` 额外一次 A 场景 CPU profile）。在 `package.json` 加 `test:perf`；`.gitignore` 加 `.tmp/`；`npm install` 仅装 `node_modules`（D 盘，puppeteer-core 26.3.0；npm cache 确认在 `D:\nodejs\node_cache`）。**没有改 `js/`/`css/`/`index.html` 游戏代码**。
- 新增硬性要求：根 `AGENTS.md`（进度同步五件套 + D 盘下载/缓存/临时文件 + DoD）；`docs/process/README.md` 第 0 节、`docs/README.md`、根 README 入口同步；ADR-0006。
- 基线命令：`npm run test:perf -- --runs=3 --out=docs/process/materials/2026-12-25-PERF-01-baseline.json --profile --profile-out=docs/process/materials/2026-12-25-PERF-01-baseline-A.cpuprofile`（本机 Win10 / i7-7700HQ / Chrome 157 headless / 1280×720 / DPR2 / WebGL ANGLE Intel HD 630；base commit `7d22680` + 工作区）。
- 结果（3 次中位）：**A 命中 p50 858.45ms / p95 1028.29ms / p99 1072.38ms，>50ms 帧 12，longtask 3**；**B Boss p95 900.78ms**；**C-battle p95 204.1ms（p50 50ms，约 20fps，无命中无输入）**；**C-menu p95 33.4ms**。A 的 CPU profile：90.79% `(idle)`，CDP TaskDuration 仅 0.57–0.83s/10s（Script 0.32–0.44s）；`stroke/strokeText/fill` ≈203ms、`Renderer._drawParticles` 15.89ms、`createRadialGradient` 12.88ms。**结论：JS 主线程不是瓶颈，但不能由 CPU profile 证明 filter 是根因；C-battle 已仅 20fps，说明战斗基础每帧成本也要在 M1 处理。**
- 验证：`node --check tests/perf.mjs`；`npm run test:all` 全过——桌面 16/16、移动 6/6、输入闭环通关 1/1（46.8s、甲、0 承伤，Windows 本机复跑）。`npm run test:perf` 的页面错误列表为空。性能工具没有加进 `test:all`（硬件相关，按计划单独记录）。
- 材料：[2026-12-25-PERF-01-baseline.md](../process/materials/2026-12-25-PERF-01-baseline.md)、[baseline.json](../process/materials/2026-12-25-PERF-01-baseline.json)、[baseline-A.cpuprofile](../process/materials/2026-12-25-PERF-01-baseline-A.cpuprofile)；[performance.md](../tech/performance.md) 3.2/3.4 已回填；status PERF-01 done。
- D 盘合规：Chrome `userDataDir` 移到仓库 `.tmp/perf`（D 盘、运行后清理）；先前短时探测误写到 `%TEMP%` 的 `zmxy-perf-probe.*` 已删除并确认无残留；没有把依赖/缓存下载到 C 盘。
- 未完成 / 风险：所有优化未开始（PERF-02~06 todo）；A/B 窗口内命中数很低（2–4 / 1 次）是低帧率导致；后续复测要同时看 hits 不能只看 p95；真实 GPU/headed/其他设备未测；目标门槛尚未验证。
- 下一步：**PERF-02**（去三处命中逐帧 `ctx.filter` + hitFlash/hurtFlash 在 hitstop 内按视觉时间衰减）并同场景 A/B 复测；然后 PERF-03/04/05/06。

### 2026-12-25 · DOC-01~05 · M0 文档基线完成（未改运行时代码）

- 做了什么：把 V1.0「三界问心」的设计、技术方案、计划、协作流程与初始材料落盘；建立文档索引、状态板与 5 条初始 ADR。
- 产出（均在 [docs/](../README.md)）：
  - `GDD.md`；`design/characters.md`、`chapters.md`、`progression-save.md`
  - `tech/architecture.md`、`data-schema.md`、`performance.md`、`testing.md`
  - `plans/v1.0-master-plan.md`、`plans/status.md`
  - `process/README.md`、`development-log.md`、`decisions.md`、`templates/*`、`materials/2026-12-25-v0.2-audit.md`
  - 根 `README.md` 增加文档入口，旧「下一步开发计划」被新计划入口替换。
- 验证：文档互链/相对路径检查；大纲与数值/ID 交叉核对（见下一条审计记录）。**没有改任何 `js/`、`css/`、`index.html`、测试或 package 脚本**；没有重跑测试。
- 数据/材料：[v0.2 审计](materials/2026-12-25-v0.2-audit.md)；状态板 M0 全 done。
- 未完成 / 风险：所有 V1.0 内容均为规划，尚未实现；性能没有基线数据（等待 PERF-01）；旧 README 的 16/6/1 测试结果是历史记录（本次未复核）。
- 下一步：`PERF-01` 写 `tests/perf.mjs`、测量基线（先测再改）；M1 完成前不要开始角色/章节代码。

### 2026-12-25 · AUDIT · V0.2 现状审计（只读）

- 做了什么：只读核对仓库文件、模块职责、测试入口、性能热点嫌疑；核对 README 的测试声明（未重跑）。
- 事实：git 两个提交、初始工作区干净；仅 `README.md` 一份 Markdown；`docs/screenshots/` 8 张图；`node_modules` 未安装、Node 22 可用；README 记录桌面 16/16、移动端 6/6、自动通关 1/1（README 标注 macOS + Chrome Headless）。
- 关键发现：玩家/波次/Boss/场景大量硬编码（见审计材料）；命中路径有逐帧 `ctx.filter`、逐粒子 `shadowBlur`/渐变；`hitstop` 期间 `hitFlash` 不衰减；画布 DPR 最高 2。
- 材料：[materials/2026-12-25-v0.2-audit.md](materials/2026-12-25-v0.2-audit.md)。
- 未完成 / 风险：所有性能结论仍是静态嫌疑，须 PERF-01 后用测量验证。
- 下一步：M0 文档落盘（已完成，见上条）；随后 PERF-01。
