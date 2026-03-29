---
name: gsd:audit-milestone
description: 在归档前审计 milestone 完成度是否符合原始意图
argument-hint: "[版本]"
allowed-tools:
  - Read
  - Glob
  - Grep
  - Bash
  - Task
  - Write
---
<objective>
验证 milestone 是否达成其完成定义。检查需求覆盖度、跨 phase 集成和端到端流程。

**此命令即为编排器。** 读取已有的 VERIFICATION.md 文件（phase 已在 execute-phase 期间验证），汇总技术债务和延迟的差距，然后生成集成检查器用于跨 phase 连接。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/audit-milestone.md
</execution_context>

<context>
版本：$ARGUMENTS（可选——默认为当前 milestone）

核心规划文件在 workflow 内解析（`init milestone-op`）并按需加载。

**已完成的工作：**
Glob: .planning/phases/*/*-SUMMARY.md
Glob: .planning/phases/*/*-VERIFICATION.md
</context>

<process>
执行 audit-milestone workflow，来自 @~/.claude/get-shit-done/workflows/audit-milestone.md，端到端执行。
保留所有 workflow 关卡（范围确定、验证读取、集成检查、需求覆盖、路由）。
</process>
