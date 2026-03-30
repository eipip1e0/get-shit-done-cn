---
name: gsd:autonomous
description: 自主运行所有剩余 phase——每个 phase 依次执行 discuss→plan→execute
argument-hint: "[--from N]"
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
  - Grep
  - AskUserQuestion
  - Task
---
<objective>
自主执行所有剩余 milestone phase。对每个 phase 依次执行：discuss → plan → execute。仅在需要用户决策时暂停（灰色地带接受、阻塞、验证请求）。

使用 ROADMAP.md phase 发现和 Skill() 平面调用来执行每个 phase 命令。所有 phase 完成后：milestone 审计 → 完成 → 清理。

**创建/更新：**
- `.planning/STATE.md` — 每个 phase 完成后更新
- `.planning/ROADMAP.md` — 每个 phase 完成后更新进度
- Phase 产物 — 每个 phase 的 CONTEXT.md、PLANs、SUMMARYs

**之后：** Milestone 已完成并清理。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/autonomous.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
可选标志：`--from N` — 从 phase N 开始，而不是从第一个未完成的 phase 开始。

项目上下文、phase 列表和 state 在 workflow 内部使用 init 命令（`gsd-tools.cjs init milestone-op`、`gsd-tools.cjs roadmap analyze`）解析。无需预先加载上下文。
</context>

<process>
执行 autonomous workflow，来自 @~/.claude/get-shit-done/workflows/autonomous.md，端到端执行。
保留所有 workflow 关卡（phase 发现、每个 phase 的执行、阻塞处理、进度显示）。
</process>
