---
name: gsd:fast
description: 内联执行琐碎任务——无 subagent，无规划开销
argument-hint: "[任务描述]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Bash
  - Grep
  - Glob
---

<objective>
在当前上下文中直接执行琐碎任务，无需生成 subagent
或创建 PLAN.md 文件。适用于太小而不值得规划开销的任务：
拼写错误修复、配置更改、小重构、遗漏的提交、简单的补充。

这不是 /gsd:quick 的替代品——使用 /gsd:quick 处理任何需要
研究、多步规划或验证的任务。/gsd:fast 适用于你可以
用一句话描述并在 2 分钟内执行的任务。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/fast.md
</execution_context>

<process>
执行 fast workflow，来自 @~/.claude/get-shit-done/workflows/fast.md，端到端执行。
</process>
