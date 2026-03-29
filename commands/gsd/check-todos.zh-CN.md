---
name: gsd:check-todos
description: 列出待处理的 todo 并选择一个进行处理
argument-hint: [区域过滤]
allowed-tools:
  - Read
  - Write
  - Bash
  - AskUserQuestion
---

<objective>
列出所有待处理的 todo，允许选择，为选中的 todo 加载完整上下文，并路由到适当的操作。

路由到 check-todos workflow，该 workflow 处理以下内容：
- 带区域过滤的 todo 计数和列表
- 加载完整上下文的交互式选择
- Roadmap 关联检查
- 操作路由（立即工作、添加到 phase、头脑风暴、创建 phase）
- STATE.md 更新和 git 提交
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/check-todos.md
</execution_context>

<context>
参数：$ARGUMENTS（可选的区域过滤）

Todo state 和 roadmap 关联在 workflow 内使用 `init todos` 和定向读取加载。
</context>

<process>
**按照 check-todos workflow 执行**，来自 `@~/.claude/get-shit-done/workflows/check-todos.md`。

该 workflow 处理所有逻辑，包括：
1. Todo 存在性检查
2. 区域过滤
3. 交互式列表和选择
4. 带文件摘要的完整上下文加载
5. Roadmap 关联检查
6. 操作提供和执行
7. STATE.md 更新
8. Git 提交
</process>
