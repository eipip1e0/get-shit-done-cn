---
name: gsd:plan-phase
description: 创建详细的 phase 计划（PLAN.md）并带有验证循环
argument-hint: "[phase] [--auto] [--research] [--skip-research] [--gaps] [--skip-verify] [--prd <文件>] [--reviews] [--text]"
agent: gsd-planner
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
  - Grep
  - Task
  - WebFetch
  - mcp__context7__*
---
<objective>
为 roadmap phase 创建可执行的 phase prompt（PLAN.md 文件），集成研究和验证。

**默认流程：** 研究（如果需要） → 规划 → 验证 → 完成

**编排器角色：** 解析参数、验证 phase、研究领域（除非跳过）、生成 gsd-planner、用 gsd-plan-checker 验证、迭代直至通过或达到最大迭代次数、展示结果。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/plan-phase.md
@~/.claude/get-shit-done/references/ui-brand.md
</execution_context>

<context>
Phase 编号：$ARGUMENTS（可选——省略时自动检测下一个未规划的 phase）

**标志：**
- `--research` — 即使 RESEARCH.md 存在也强制重新研究
- `--skip-research` — 跳过研究，直接进入规划
- `--gaps` — 差距关闭模式（读取 VERIFICATION.md，跳过研究）
- `--skip-verify` — 跳过验证循环
- `--prd <文件>` — 使用 PRD/验收标准文件代替 discuss-phase。自动将需求解析为 CONTEXT.md。完全跳过 discuss-phase。
- `--reviews` — 重新规划并纳入来自 REVIEWS.md 的跨 AI 审查反馈（由 `/gsd:review` 生成）
- `--text` — 使用纯文本编号列表代替 TUI 菜单（`/rc` 远程会话需要）

在任何目录查找之前，先在步骤 2 中规范化 phase 输入。
</context>

<process>
执行 plan-phase workflow，来自 @~/.claude/get-shit-done/workflows/plan-phase.md，端到端执行。
保留所有 workflow 关卡（验证、研究、规划、验证循环、路由）。
</process>
