---
name: gsd:do
description: 自动将自由文本路由到正确的 GSD 命令
argument-hint: "<描述你想做什么>"
allowed-tools:
  - Read
  - Bash
  - AskUserQuestion
---
<objective>
分析自由形式的自然语言输入，并分发到最合适的 GSD 命令。

充当智能分发器——从不自行执行工作。使用路由规则将意图匹配到最佳 GSD 命令，确认匹配后进行交接。

当你知道想做什么但不知道运行哪个 `/gsd:*` 命令时使用。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/do.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
$ARGUMENTS
</context>

<process>
执行 do workflow，来自 @~/.claude/get-shit-done/workflows/do.md，端到端执行。
将用户意图路由到最佳 GSD 命令并调用。
</process>
