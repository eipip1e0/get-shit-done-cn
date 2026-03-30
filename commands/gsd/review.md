---
name: gsd:review
description: 请求来自外部 AI CLI 的跨 AI 同行评审
argument-hint: "--phase N [--gemini] [--claude] [--codex] [--all]"
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
  - Grep
---

<objective>
调用外部 AI CLI（Gemini、Claude、Codex）独立审查 phase 计划。
生成结构化的 REVIEWS.md，包含每个审查者的反馈，可通过
/gsd:plan-phase --reviews 反馈到规划中。

**流程：** 检测 CLI → 构建审查 prompt → 调用每个 CLI → 收集响应 → 写入 REVIEWS.md
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/review.md
</execution_context>

<context>
Phase 编号：从 $ARGUMENTS 提取（必填）

**标志：**
- `--gemini` — 包含 Gemini CLI 审查
- `--claude` — 包含 Claude CLI 审查（使用独立会话）
- `--codex` — 包含 Codex CLI 审查
- `--all` — 包含所有可用的 CLI
</context>

<process>
执行 review workflow，来自 @~/.claude/get-shit-done/workflows/review.md，端到端执行。
</process>
