---
name: gsd:new-workspace
description: 创建带有仓库副本和独立 .planning/ 的隔离 workspace
argument-hint: "--name <名称> [--repos repo1,repo2] [--path /目标路径] [--strategy worktree|clone] [--分支名] [--auto]"
allowed-tools:
  - Read
  - Bash
  - Write
  - AskUserQuestion
---
<context>
**标志：**
- `--name`（必填）— Workspace 名称
- `--repos` — 逗号分隔的仓库路径或名称。如果省略，从 cwd 中的子 git 仓库交互式选择
- `--path` — 目标目录。默认为 `~/gsd-workspaces/<name>`
- `--strategy` — `worktree`（默认，轻量级）或 `clone`（完全独立）
- `--branch` — 要检出的分支。默认为 `workspace/<name>`
- `--auto` — 跳过交互式问题，使用默认值
</context>

<objective>
创建一个物理 workspace 目录，包含指定 git 仓库的副本（作为 worktree 或 clone），带有独立的 `.planning/` 目录用于隔离的 GSD 会话。

**使用场景：**
- 多仓库编排：在并行工作中使用独立 GSD 状态处理仓库子集
- 功能分支隔离：为当前仓库创建带有独立 `.planning/` 的 worktree

**创建：**
- `<path>/WORKSPACE.md` — workspace 清单
- `<path>/.planning/` — 独立的规划目录
- `<path>/<repo>/` — 每个指定仓库的 git worktree 或 clone

**此命令之后：** `cd` 进入 workspace 并运行 `/gsd:new-project` 初始化 GSD。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/new-workspace.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<process>
执行 new-workspace workflow，来自 @~/.claude/get-shit-done/workflows/new-workspace.md，端到端执行。
保留所有 workflow 关卡（验证、审批、提交、路由）。
</process>
