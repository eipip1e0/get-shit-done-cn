---
name: gsd:new-milestone
description: 开始新的 milestone 周期——更新 PROJECT.md 并路由到需求
argument-hint: "[milestone 名称，如 'v1.1 通知功能']"
allowed-tools:
  - Read
  - Write
  - Bash
  - Task
  - AskUserQuestion
---
<objective>
开始新的 milestone：提问 → 研究（可选） → 需求 → roadmap。

相当于 new-project 的遗留版本。项目已存在，PROJECT.md 有历史记录。收集"下一步做什么"，更新 PROJECT.md，然后运行需求 → roadmap 周期。

**创建/更新：**
- `.planning/PROJECT.md` — 更新新 milestone 目标
- `.planning/research/` — 领域研究（可选，仅限新功能）
- `.planning/REQUIREMENTS.md` — 本 milestone 的限定需求
- `.planning/ROADMAP.md` — phase 结构（继续编号）
- `.planning/STATE.md` — 为新 milestone 重置

**之后：** `/gsd:plan-phase [N]` 开始执行。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/new-milestone.md
@~/.claude/get-shit-done/references/questioning.md
@~/.claude/get-shit-done/references/ui-brand.md
@~/.claude/get-shit-done/templates/project.md
@~/.claude/get-shit-done/templates/requirements.md
</execution_context>

<context>
Milestone 名称：$ARGUMENTS（可选——未提供时将提示）

项目和 milestone 上下文文件在 workflow 内部解析（`init new-milestone`），并在使用 subagent 时通过 `<files_to_read>` 块委派。
</context>

<process>
执行 new-milestone workflow，来自 @~/.claude/get-shit-done/workflows/new-milestone.md，端到端执行。
保留所有 workflow 关卡（验证、提问、研究、需求、roadmap 审批、提交）。
</process>
