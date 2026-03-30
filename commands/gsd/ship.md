---
name: gsd:ship
description: 创建 PR，运行审查，并在验证通过后准备合并
argument-hint: "[phase 编号或 milestone，如 '4' 或 'v1.0']"
allowed-tools:
  - Read
  - Bash
  - Grep
  - Glob
  - Write
  - AskUserQuestion
---
<objective>
桥接本地完成 → 已合并 PR。在 /gsd:verify-work 通过后，发布工作：推送分支、创建带有自动生成正文的 PR、可选触发审查并跟踪合并。

关闭 plan → execute → verify → ship 循环。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/ship.md
</execution_context>

执行 ship workflow，来自 @~/.claude/get-shit-done/workflows/ship.md，端到端执行。
