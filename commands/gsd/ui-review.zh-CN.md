---
name: gsd:ui-review
description: 已实现前端代码的回顾性 6 柱视觉审计
argument-hint: "[phase]"
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
  - Grep
  - Task
  - AskUserQuestion
---
<objective>
进行回顾性 6 柱视觉审计。生成带等级评估（每柱 1-4 分）的 UI-REVIEW.md。适用于任何项目。
输出：{phase_num}-UI-REVIEW.md
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/ui-review.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
Phase: $ARGUMENTS——可选，默认为最后一个已完成的 phase。
</context>

<process>
执行 @~/.claude/get-shit-done/workflows/ui-review.md，端到端执行。
保留所有 workflow 关卡。
</process>
