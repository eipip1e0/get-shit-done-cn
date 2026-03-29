---
name: gsd:plant-seed
description: 捕获带有触发条件的前瞻性想法——在合适的 milestone 时自动浮现
argument-hint: "[想法摘要]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Bash
  - AskUserQuestion
---

<objective>
捕获一个对现在来说太大但在合适的 milestone 到来时应该自动浮现的想法。Seed 解决上下文腐烂问题：代替在 Deferred 中无人阅读的一行描述，seed 保留完整的 WHY（为什么）、WHEN（何时浮现）和指向详情的面包屑。

创建：.planning/seeds/SEED-NNN-slug.md
被以下命令消费：/gsd:new-milestone（扫描 seed 并展示匹配项）
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/plant-seed.md
</execution_context>

<process>
执行 plant-seed workflow，来自 @~/.claude/get-shit-done/workflows/plant-seed.md，端到端执行。
</process>
