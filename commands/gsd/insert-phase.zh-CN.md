---
name: gsd:insert-phase
description: 将紧急工作作为小数 phase（如 72.1）插入到现有 phase 之间
argument-hint: <在哪个 phase 后> <描述>
allowed-tools:
  - Read
  - Write
  - Bash
---

<objective>
在 milestone 执行过程中发现必须在现有整数 phase 之间完成的紧急工作时，插入小数 phase。

使用小数编号（72.1、72.2 等）来保留计划 phase 的逻辑顺序，同时适应紧急插入。

目的：在执行过程中处理发现的紧急工作，无需重新编号整个 roadmap。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/insert-phase.md
</execution_context>

<context>
参数：$ARGUMENTS（格式：<在哪个 phase 后> <描述>）

Roadmap 和 state 在 workflow 内通过 `init phase-op` 和定向工具调用解析。
</context>

<process>
执行 insert-phase workflow，来自 @~/.claude/get-shit-done/workflows/insert-phase.md，端到端执行。
保留所有验证关卡（参数解析、phase 验证、小数计算、roadmap 更新）。
</process>
