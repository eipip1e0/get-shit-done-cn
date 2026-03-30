---
name: gsd:health
description: 诊断规划目录健康状况并可选修复问题
argument-hint: [--repair]
allowed-tools:
  - Read
  - Bash
  - Write
  - AskUserQuestion
---
<objective>
验证 `.planning/` 目录完整性并报告可操作的问题。检查缺失文件、无效配置、不一致状态和孤立计划。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/health.md
</execution_context>

<process>
执行 health workflow，来自 @~/.claude/get-shit-done/workflows/health.md，端到端执行。
从参数中解析 --repair 标志并传递给 workflow。
</process>
