---
name: gsd:remove-phase
description: 从 roadmap 中移除未来的 phase 并重新编号后续 phase
argument-hint: <phase 编号>
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
---
<objective>
从 roadmap 中移除未开始的未来 phase，并重新编号所有后续 phase 以保持干净的线性序列。

目的：干净地移除你决定不做的工作，不会用已取消/已延迟的标记污染上下文。
输出：Phase 已删除，所有后续 phase 已重新编号，git 提交作为历史记录。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/remove-phase.md
</execution_context>

<context>
Phase: $ARGUMENTS

Roadmap 和 state 在 workflow 内通过 `init phase-op` 和定向读取解析。
</context>

<process>
执行 remove-phase workflow，来自 @~/.claude/get-shit-done/workflows/remove-phase.md，端到端执行。
保留所有验证关卡（未来 phase 检查、工作检查）、重新编号逻辑和提交。
</process>
