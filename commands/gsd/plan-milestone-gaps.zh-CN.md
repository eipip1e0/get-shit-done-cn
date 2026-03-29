---
name: gsd:plan-milestone-gaps
description: 创建 phase 来关闭 milestone 审计发现的所有差距
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
  - Grep
  - AskUserQuestion
---
<objective>
创建所有必要的 phase 来关闭 `/gsd:audit-milestone` 发现的差距。

读取 MILESTONE-AUDIT.md，将差距分组为逻辑 phase，在 ROADMAP.md 中创建 phase 条目，并提供规划每个 phase 的选项。

一个命令创建所有修复 phase——无需为每个差距手动执行 `/gsd:add-phase`。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/plan-milestone-gaps.md
</execution_context>

<context>
**审计结果：**
Glob: .planning/v*-MILESTONE-AUDIT.md（使用最近的）

原始意图和当前规划状态在 workflow 内按需加载。
</context>

<process>
执行 plan-milestone-gaps workflow，来自 @~/.claude/get-shit-done/workflows/plan-milestone-gaps.md，端到端执行。
保留所有 workflow 关卡（审计加载、优先级排序、phase 分组、用户确认、roadmap 更新）。
</process>
