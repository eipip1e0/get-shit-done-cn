---
name: gsd:ui-phase
description: 为前端 phase 生成 UI 设计合约（UI-SPEC.md）
argument-hint: "[phase]"
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
  - Grep
  - Task
  - WebFetch
  - AskUserQuestion
  - mcp__context7__*
---
<objective>
为前端 phase 创建 UI 设计合约（UI-SPEC.md）。
编排 gsd-ui-researcher 和 gsd-ui-checker。
流程：验证 → 研究 UI → 验证 UI-SPEC → 完成
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/ui-phase.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
Phase 编号：$ARGUMENTS——可选，省略时自动检测下一个未规划的 phase。
</context>

<process>
执行 @~/.claude/get-shit-done/workflows/ui-phase.md，端到端执行。
保留所有 workflow 关卡。
</process>
