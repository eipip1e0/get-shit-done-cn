---
name: gsd:audit-uat
description: 所有未完成 UAT 和验证条目的跨 phase 审计
allowed-tools:
  - Read
  - Glob
  - Grep
  - Bash
---
<objective>
扫描所有 phase 中的待处理、已跳过、已阻塞和 human_needed 状态的 UAT 条目。与代码库交叉引用以检测过时的文档。生成优先级化的人工测试计划。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/audit-uat.md
</execution_context>

<context>
核心规划文件在 workflow 内通过 CLI 加载。

**范围：**
Glob: .planning/phases/*/*-UAT.md
Glob: .planning/phases/*/*-VERIFICATION.md
</context>
