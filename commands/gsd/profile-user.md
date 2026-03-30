---
name: gsd:profile-user
description: 生成开发者行为画像并创建 Claude 可发现的产物
argument-hint: "[--questionnaire] [--refresh]"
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
从会话分析（或问卷）生成开发者行为画像，并生成产物（USER-PROFILE.md、/gsd:dev-preferences、CLAUDE.md 部分），以个性化 Claude 的响应。

路由到 profile-user workflow，该 workflow 编排完整流程：同意关卡、会话分析或问卷回退、画像生成、结果展示和产物选择。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/profile-user.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
来自 $ARGUMENTS 的标志：
- `--questionnaire` -- 完全跳过会话分析，使用仅问卷路径
- `--refresh` -- 即使画像存在也重新构建，备份旧画像，展示维度差异
</context>

<process>
端到端执行 profile-user workflow。

该 workflow 处理所有逻辑，包括：
1. 初始化和已有画像检测
2. 会话分析前的同意关卡
3. 会话扫描和数据充分性检查
4. 会话分析（profiler agent）或问卷回退
5. 跨项目拆分解析
6. 将画像写入 USER-PROFILE.md
7. 带成绩单和亮点的结果展示
8. 产物选择（dev-preferences、CLAUDE.md 部分）
9. 顺序产物生成
10. 带刷新差异的摘要（如果适用）
</process>
