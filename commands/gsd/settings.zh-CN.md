---
name: gsd:settings
description: 配置 GSD workflow 开关和模型配置文件
allowed-tools:
  - Read
  - Write
  - Bash
  - AskUserQuestion
---

<objective>
通过多问题提示交互式配置 GSD workflow agent 和模型配置文件。

路由到 settings workflow，该 workflow 处理以下内容：
- 配置文件存在性确保
- 当前设置读取和解析
- 交互式 5 个问题的提示（模型、研究、plan_check、verifier、分支）
- 配置合并和写入
- 带快速命令引用的确认展示
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/settings.md
</execution_context>

<process>
**按照 settings workflow 执行**，来自 `@~/.claude/get-shit-done/workflows/settings.md`。

该 workflow 处理所有逻辑，包括：
1. 如果缺失则使用默认值创建配置文件
2. 读取当前配置
3. 带预选的交互式设置展示
4. 答案解析和配置合并
5. 文件写入
6. 确认展示
</process>
