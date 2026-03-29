---
name: gsd:remove-workspace
description: 移除 GSD workspace 并清理 worktree
argument-hint: "<workspace 名称>"
allowed-tools:
  - Bash
  - Read
  - AskUserQuestion
---
<context>
**参数：**
- `<workspace 名称>`（必填）— 要移除的 workspace 名称
</context>

<objective>
在确认后移除 workspace 目录。对于 worktree 策略，先对每个成员仓库运行 `git worktree remove`。如果任何仓库有未提交的更改则拒绝操作。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/remove-workspace.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<process>
执行 remove-workspace workflow，来自 @~/.claude/get-shit-done/workflows/remove-workspace.md，端到端执行。
</process>
