---
name: gsd:manager
description: 从一个终端管理多个 phase 的交互式指挥中心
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
单终端指挥中心，用于管理一个 milestone。显示所有 phase 的仪表板，带视觉状态指示器，推荐最佳下一步操作，并分发工作——discuss 内联运行，plan/execute 作为后台 agent 运行。

为希望从一个终端跨 phase 并行工作的高级用户设计：在讨论一个 phase 的同时，另一个 phase 在后台规划或执行。

**创建/更新：**
- 不直接创建文件——通过 Skill() 和后台 Task agent 分发到现有 GSD 命令。
- 读取 `.planning/STATE.md`、`.planning/ROADMAP.md`、phase 目录以获取状态。

**之后：** 用户管理完成后退出，或所有 phase 完成后建议 milestone 生命周期。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/manager.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
无需参数。需要一个包含 ROADMAP.md 和 STATE.md 的活跃 milestone。

项目上下文、phase 列表、依赖和推荐在 workflow 内部使用 `gsd-tools.cjs init manager` 解析。无需预先加载上下文。
</context>

<process>
执行 manager workflow，来自 @~/.claude/get-shit-done/workflows/manager.md，端到端执行。
维护仪表板刷新循环，直到用户退出或所有 phase 完成。
</process>
