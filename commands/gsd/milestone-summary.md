---
type: prompt
name: gsd:milestone-summary
description: 从 milestone 产物生成综合项目摘要，用于团队入职和审查
argument-hint: "[版本]"
allowed-tools:
  - Read
  - Write
  - Bash
  - Grep
  - Glob
---

<objective>
为团队入职和项目审查生成结构化的 milestone 摘要。读取已完成的 milestone 产物（ROADMAP、REQUIREMENTS、CONTEXT、SUMMARY、VERIFICATION 文件），生成一份易于理解的概述，说明构建了什么、如何构建以及为什么构建。

目的：使新团队成员通过阅读一份文档并提出后续问题就能理解一个已完成的项目。
输出：MILESTONE_SUMMARY 写入 `.planning/reports/`，内联展示，可选交互式问答。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/milestone-summary.md
</execution_context>

<context>
**项目文件：**
- `.planning/ROADMAP.md`
- `.planning/PROJECT.md`
- `.planning/STATE.md`
- `.planning/RETROSPECTIVE.md`
- `.planning/milestones/v{version}-ROADMAP.md`（如果已归档）
- `.planning/milestones/v{version}-REQUIREMENTS.md`（如果已归档）
- `.planning/phases/*-*/`（SUMMARY.md、VERIFICATION.md、CONTEXT.md、RESEARCH.md）

**用户输入：**
- 版本：$ARGUMENTS（可选——默认为当前/最新的 milestone）
</context>

<process>
读取并执行 milestone-summary workflow，来自 @~/.claude/get-shit-done/workflows/milestone-summary.md，端到端执行。
</process>

<success_criteria>
- Milestone 版本已解析（来自参数、STATE.md 或归档扫描）
- 已读取所有可用产物（ROADMAP、REQUIREMENTS、CONTEXT、SUMMARY、VERIFICATION、RESEARCH、RETROSPECTIVE）
- 摘要文档已写入 `.planning/reports/MILESTONE_SUMMARY-v{version}.md`
- 所有 7 个部分已生成（概述、架构、Phase、决策、需求、技术债务、入门指南）
- 摘要已内联展示给用户
- 提供交互式问答
- STATE.md 已更新
</success_criteria>
