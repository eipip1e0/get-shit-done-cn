---
name: gsd:quick
description: 使用 GSD 保证（原子提交、状态跟踪）执行快速任务，但跳过可选 agent
argument-hint: "[--full] [--discuss] [--research]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - Task
  - AskUserQuestion
---
<objective>
使用 GSD 保证（原子提交、STATE.md 跟踪）执行小型临时任务。

Quick 模式是同一系统，但路径更短：
- 生成 gsd-planner（quick 模式）+ gsd-executor(s)
- Quick 任务位于 `.planning/quick/`，与计划 phase 分开
- 更新 STATE.md "Quick Tasks Completed" 表（不是 ROADMAP.md）

**默认：** 跳过研究、讨论、plan-checker、verifier。当你确切知道要做什么时使用。

**`--discuss` 标志：** 规划前的轻量讨论阶段。暴露假设，澄清灰色地带，在 CONTEXT.md 中捕获决策。当任务存在值得提前解决的模糊性时使用。

**`--full` 标志：** 启用计划检查（最多 2 次迭代）和执行后验证。当你想要质量保证但不需要完整的 milestone 仪式时使用。

**`--research` 标志：** 在规划前生成一个专注的研究 agent。调查实现方法、库选项和任务的陷阱。当你不确定最佳方法时使用。

标志可组合：`--discuss --research --full` 提供讨论 + 研究 + 计划检查 + 验证。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/quick.md
</execution_context>

<context>
$ARGUMENTS

上下文文件在 workflow 内部解析（`init quick`），并通过 `<files_to_read>` 块委派。
</context>

<process>
执行 quick workflow，来自 @~/.claude/get-shit-done/workflows/quick.md，端到端执行。
保留所有 workflow 关卡（验证、任务描述、规划、执行、状态更新、提交）。
</process>
