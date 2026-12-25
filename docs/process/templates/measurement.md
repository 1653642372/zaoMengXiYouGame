# 性能测量记录模板

> 文件名：`docs/process/materials/YYYY-MM-DD-<task-id>-<scenario>.md`；原始 JSON/profile 同名保存。详见 [performance.md](../../tech/performance.md) 第 3 节。

## 1. 环境与构建

- 日期 / 任务 ID / 场景：
- commit / 分支 / 是否含未提交改动：
- OS / CPU / GPU / 内存：
- Chrome / Edge 版本（及是否 headed）：
- 视口 / DPR / `quality` / `hitstopScale`：
- 页面打开方式（`file://` / http）：
- 电源模式/其他负载说明：

## 2. 场景与命令

- 场景（A 命中密集 / B Boss / C 基准）与测试夹具：
- 固定随机种子/夹具状态：
- 测量窗口/预热：
- 命令（如 `npm run test:perf -- --runs=3 --headed`）：
- 运行次数/取哪次/如何汇总：

## 3. 指标（每次/中位数）

| 次 | p50 帧间隔 ms | p95 ms | p99 ms | 最大 ms | >50ms 帧数 | longtask(>50ms) 次数 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 中位数 | | | | | | | |

- CDP Performance metrics（ScriptDuration/TaskDuration/JSHeap 等，如有）：
- 粒子统计（活跃数/上限/quality 系数）：

## 4. CPU profile 摘要

- profile 文件（如有）：
- Top 函数/耗时占比：
- 是否出现 `CanvasRenderingContext2D.filter` / shadowBlur / GC / 布局等疑点：

## 5. 结论

- 相对基线变化（p95 %、长帧数）：
- 是否达 [performance.md](../../tech/performance.md) 3.3 门槛：
- 观感/手工复核（闪白、顿帧、音效、粒子是否保留）：
- 残余瓶颈 / 下一步 / 是否接受降级方案：

## 6. 附件

- 原始 JSON：
- profile：
- 截图/录屏：
