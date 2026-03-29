---
name: gsd:resume-work
description: 从上一个会话恢复工作并完整还原上下文
allowed-tools:
  - Read
  - Bash
  - Write
  - AskUserQuestion
  - SlashCommand
---

<objective>
恢复完整的项目上下文并从上一个会话无缝继续工作。

路由到 resume-project workflow，该 workflow 处理以下内容：

- STATE.md 加载（或在缺失时重建）
- 检查点检测（.continue-here 文件）
- 未完成工作检测（有 PLAN 但无 SUMMARY）
- 状态展示
- 上下文感知的下一步操作路由
  </objective>

<execution_context>
@~/.claude/get-shit-done/workflows/resume-project.md
</execution_context>

<process>
**按照 resume-project workflow 执行**，来自 `@~/.claude/get-shit-done/workflows/resume-project.md`。

该 workflow 处理所有恢复逻辑，包括：

1. 项目存在性验证
2. STATE.md 加载或重建
3. 检查点和未完成工作检测
4. 可视状态展示
5. 上下文感知的选项提供（检查 CONTEXT.md 后建议 plan 或 discuss）
6. 路由到适当的下一步命令
7. 会话连续性更新
   </process>
