---
name: gsd:add-todo
description: 从当前会话上下文中捕获想法或任务为 todo
argument-hint: [可选描述]
allowed-tools:
  - Read
  - Write
  - Bash
  - AskUserQuestion
---

<objective>
在 GSD 会话中出现的想法、任务或问题作为结构化 todo 捕获，以便后续处理。

路由到 add-todo workflow，该 workflow 处理以下内容：
- 目录结构创建
- 从参数或会话中提取内容
- 从文件路径推断区域
- 重复检测与处理
- 使用 frontmatter 创建 todo 文件
- STATE.md 更新
- Git 提交
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/add-todo.md
</execution_context>

<context>
参数：$ARGUMENTS（可选的 todo 描述）

State 在 workflow 内通过 `init todos` 和定向读取解析。
</context>

<process>
**按照 add-todo workflow 执行**，来自 `@~/.claude/get-shit-done/workflows/add-todo.md`。

该 workflow 处理所有逻辑，包括：
1. 目录确保
2. 已有区域检查
3. 内容提取（参数或会话）
4. 区域推断
5. 重复检查
6. 使用 slug 生成创建文件
7. STATE.md 更新
8. Git 提交
</process>
