---
name: gsd:verify-work
description: 通过对话式 UAT 验证已构建的功能
argument-hint: "[phase 编号，如 '4']"
allowed-tools:
  - Read
  - Bash
  - Glob
  - Grep
  - Edit
  - Write
  - Task
---
<objective>
通过带持久状态的对话式测试验证已构建的功能。

目的：从用户视角确认 Claude 构建的内容实际有效。一次一个测试，纯文本响应，无审讯。发现问题时，自动诊断、规划修复并准备执行。

输出：{phase_num}-UAT.md 跟踪所有测试结果。如果发现问题：已诊断差距、已验证修复计划，准备执行 /gsd:execute-phase
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/verify-work.md
@~/.claude/get-shit-done/templates/UAT.md
</execution_context>

<context>
Phase: $ARGUMENTS（可选）
- 如果提供：测试特定 phase（如 "4"）
- 如果未提供：检查活跃会话或提示输入 phase

上下文文件在 workflow 内部解析（`init verify-work`），并通过 `<files_to_read>` 块委派。
</context>

<process>
执行 verify-work workflow，来自 @~/.claude/get-shit-done/workflows/verify-work.md，端到端执行。
保留所有 workflow 关卡（会话管理、测试展示、诊断、修复规划、路由）。
</process>
