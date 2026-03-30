---
name: gsd:note
description: 零摩擦想法捕获。追加、列出或将笔记提升为 todo。
argument-hint: "<文本> | list | promote <N> [--global]"
allowed-tools:
  - Read
  - Write
  - Glob
  - Grep
---
<objective>
零摩擦想法捕获——一次 Write 调用，一行确认。

三个子命令：
- **append**（默认）：保存带时间戳的笔记文件。不提问，不格式化。
- **list**：显示项目和全局范围内的所有笔记。
- **promote**：将笔记转换为结构化 todo。

内联运行——不使用 Task、AskUserQuestion、Bash。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/note.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
$ARGUMENTS
</context>

<process>
执行 note workflow，来自 @~/.claude/get-shit-done/workflows/note.md，端到端执行。
根据参数捕获笔记、列出笔记或提升为 todo。
</process>
