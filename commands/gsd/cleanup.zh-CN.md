---
name: gsd:cleanup
description: 归档已完成 milestone 中累积的 phase 目录
---
<objective>
将已完成 milestone 中的 phase 目录归档到 `.planning/milestones/v{X.Y}-phases/`。

当 `.planning/phases/` 中积累了过去 milestone 的目录时使用此命令。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/cleanup.md
</execution_context>

<process>
按照 cleanup workflow 执行，来自 @~/.claude/get-shit-done/workflows/cleanup.md。
识别已完成的 milestone，展示试运行摘要，并在确认后归档。
</process>
