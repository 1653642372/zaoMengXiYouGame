# 2026-12-27 · QLT-01 · content/progression 纳入 test:all 与旧测试迁新 API

> 任务：QLT-01 · 状态：done（依赖 DATA-01、SAVE-02、UI-01） · 提交：`3a1bc8c`（已推送 `origin/main`；直接在 `main` 开发）
> 关联：[testing.md](../../tech/testing.md)、[architecture.md](../../tech/architecture.md) 8、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 结论

QLT-01 验收（新测试与旧测试全过；脚本纳入 `test:all`）已满足：

- `package.json` 的 `test:all` 改为依次运行：`npm test`（smoke）→ `test:content` → `test:progression` → `test:worldmap` → `test:mobile` → `test:playthrough`；性能测试仍独立（硬件相关）。
- 旧测试主流程迁到新 API：
  - `tests/smoke.mjs`：`submitWin` → `submitStageResult('0-1', {win:true,...})`；`getRecords().clears` → `getStageRecord('0-1')`（空记录安全回退）。
  - `tests/playthrough.mjs`：通关记录读取改 `getStageRecord('0-1')`。
  - `tests/worldmap.mjs`：`seedRecord` 从写旧 `zmxy.records.v1` 改为 `resetProgress + submitStageResult('0-1',...)` 后刷新，验证 v2 持久化。
  - `tests/progression.mjs`：失败/暂停/未知版本/存储不可用/写入失败等主流程的 `getRecords().clears` 改 `getStageRecord('0-1')`；兼容层 `getRecords/submitWin/clearRecords` 仅保留在明确的兼容层/旧档迁移断言中（组 2/4/8），不再作为主流程状态源。
- 旧断言未删减：smoke 19、worldmap 8、mobile 6、playthrough 1 全部保留；content 7、progression 11 全过。

## 2. 改动文件

- `package.json`：`test:all` 纳入 `test:content`、`test:progression`。
- `tests/smoke.mjs`、`tests/playthrough.mjs`、`tests/worldmap.mjs`、`tests/progression.mjs`：主流程迁新 API（见上）；`tests/worldmap.mjs` 的 `seedRecord` 改用 v2 API。
- 文档：`docs/plans/status.md`、`docs/process/development-log.md`、`docs/process/materials/2026-12-27-QLT-01-test-scripts.md`、`docs/tech/testing.md`、`docs/tech/architecture.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、根 `README.md`、`AGENTS.md` 页脚。

## 3. 验证

环境：Windows；Node v22.20.0；Chrome 159.0.8154.113 Headless；`file://`。

| 命令 | 结果 |
| --- | --- |
| `npm run test:all` | **桌面 19/19、内容 7/7、进度 11/11、大地图 8/8、移动 6/6、自动通关 1/1** |
| 自动通关摘要 | 51.7s、甲、最高连击 19、承伤 10、命中 64、技能 8、拾取 4 |
| `node --check`（js 全部 24 文件） | 通过 |
| `git diff --check` | 通过 |

原始输出见 [2026-12-27-QLT-01-test-output.txt](2026-12-27-QLT-01-test-output.txt)。

## 4. 说明与残余风险

- 本次只改测试脚本/测试读取方式与文档，不改游戏运行时逻辑与数值；`test:perf` 仍独立运行。
- `test:all` 耗时增加（新增 content/progression），属预期；仍为分层测试，perf 不进入。
- 兼容层 `getRecords/submitWin/clearRecords` 仍保留并有专门断言，供旧测试/旧档迁移与外部脚本过渡；新代码统一用 `getProgress/getStageRecord/isStageUnlocked/getResumeStage/submitStageResult/resetProgress`。
- 下一步：**M3 CHAR-01 角色框架/选人 UI/HUD**（随后 CHAR-02 孙悟空、CHAR-04 小白龙、QLT-02）。
