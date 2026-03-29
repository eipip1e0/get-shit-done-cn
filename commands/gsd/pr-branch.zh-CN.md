---
name: gsd:pr-branch
description: 通过过滤掉 .planning/ 提交创建干净的 PR 分支——准备就绪可用于代码审查
argument-hint: "[目标分支，默认: main]"
allowed-tools:
  - Bash
  - Read
  - AskUserQuestion
---

<objective>
通过从当前分支过滤掉 .planning/ 提交，创建适合 pull request 的干净分支。审查者只看到代码变更，而不是 GSD 规划产物。

这解决了 PR diff 中充满 PLAN.md、SUMMARY.md、STATE.md 变更而这些变更与代码审查无关的问题。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/pr-branch.md
</execution_context>

<process>
执行 pr-branch workflow，来自 @~/.claude/get-shit-done/workflows/pr-branch.md，端到端执行。
</process>
