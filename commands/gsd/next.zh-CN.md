---
name: gsd:next
description: 自动推进到 GSD workflow 中的下一个逻辑步骤
allowed-tools:
  - Read
  - Bash
  - Grep
  - Glob
  - SlashCommand
---
<objective>
检测当前项目状态并自动调用下一个逻辑 GSD workflow 步骤。
无需参数——读取 STATE.md、ROADMAP.md 和 phase 目录以确定下一步。

专为快速多项目 workflow 设计，在这些场景中记住你在哪个 phase/步骤是额外负担。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/next.md
</execution_context>

<process>
执行 next workflow，来自 @~/.claude/get-shit-done/workflows/next.md，端到端执行。
</process>
