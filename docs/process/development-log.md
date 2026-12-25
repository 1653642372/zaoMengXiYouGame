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
