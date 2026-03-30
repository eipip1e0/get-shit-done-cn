---
name: gsd:execute-phase
description: 使用基于波次的并行化执行 phase 中的所有计划
argument-hint: "<phase 编号> [--wave N] [--gaps-only] [--interactive]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - Task
  - TodoWrite
  - AskUserQuestion
---
<objective>
使用基于波次的并行执行来执行 phase 中的所有计划。

编排器保持精简：发现计划、分析依赖、分组为波次、生成 subagent、收集结果。每个 subagent 加载完整的 execute-plan 上下文并处理自己的计划。

可选波次过滤器：
- `--wave N` 仅执行第 N 波，用于节奏控制、配额管理或分阶段推出
- phase 验证/完成仅在所选波次完成后没有未完成的计划时才进行

标志处理规则：
- 下面记录的可选标志是可用行为，而非隐含的活动行为
- 仅当其字面标记出现在 `$ARGUMENTS` 中时，标志才是活动的
- 如果文档化的标志不存在于 `$ARGUMENTS` 中，则视为非活动

上下文预算：约 15% 编排器，每个 subagent 100% 全新。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-phase.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
Phase: $ARGUMENTS

**可用的可选标志（仅文档——非自动活动）：**
- `--wave N` — 仅执行 phase 中的第 N 波。当你需要控制执行节奏或保持在使用限制内时使用。
- `--gaps-only` — 仅执行差距关闭计划（frontmatter 中带 `gap_closure: true` 的计划）。在 verify-work 创建修复计划后使用。
- `--interactive` — 以内联方式顺序执行计划（无 subagent），任务之间有用户检查点。较低的 token 使用量，结对编程风格。最适合小型 phase、bug 修复和验证差距。

**活动标志必须从 `$ARGUMENTS` 推导：**
- `--wave N` 仅在 `$ARGUMENTS` 中存在字面 `--wave` 标记时才活动
- `--gaps-only` 仅在 `$ARGUMENTS` 中存在字面 `--gaps-only` 标记时才活动
- `--interactive` 仅在 `$ARGUMENTS` 中存在字面 `--interactive` 标记时才活动
- 如果这些标记均未出现，则运行标准的完整 phase 执行流程，不带标志特定的过滤
- 不要因为此 prompt 中有文档就推断标志是活动的

上下文文件在 workflow 内部通过 `gsd-tools init execute-phase` 和每个 subagent 的 `<files_to_read>` 块解析。
</context>

<process>
执行 execute-phase workflow，来自 @~/.claude/get-shit-done/workflows/execute-phase.md，端到端执行。
保留所有 workflow 关卡（波次执行、检查点处理、验证、状态更新、路由）。
</process>
