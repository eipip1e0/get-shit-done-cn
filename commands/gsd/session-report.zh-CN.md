---
name: gsd:session-report
description: 生成带有 token 使用量估算、工作总结和结果的会话报告
allowed-tools:
  - Read
  - Bash
  - Write
---
<objective>
生成结构化的 SESSION_REPORT.md 文档，捕获会话结果、执行的工作和估算的资源使用量。提供可共享的会话后审查产物。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/session-report.md
</execution_context>

<process>
执行 session-report workflow，来自 @~/.claude/get-shit-done/workflows/session-report.md，端到端执行。
</process>
