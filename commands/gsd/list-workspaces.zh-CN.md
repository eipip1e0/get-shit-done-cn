---
name: gsd:list-workspaces
description: 列出活跃的 GSD workspace 及其状态
allowed-tools:
  - Bash
  - Read
---
<objective>
扫描 `~/gsd-workspaces/` 中包含 `WORKSPACE.md` 清单的 workspace 目录。显示摘要表格，包含名称、路径、仓库数量、策略和 GSD 项目状态。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/list-workspaces.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<process>
执行 list-workspaces workflow，来自 @~/.claude/get-shit-done/workflows/list-workspaces.md，端到端执行。
</process>
