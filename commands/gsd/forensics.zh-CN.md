---
type: prompt
name: gsd:forensics
description: 失败 GSD workflow 的事后调查——分析 git 历史、产物和状态以诊断问题
argument-hint: "[问题描述]"
allowed-tools:
  - Read
  - Write
  - Bash
  - Grep
  - Glob
---

<objective>
调查 GSD workflow 执行过程中出了什么问题。分析 git 历史、`.planning/` 产物和文件系统状态，以检测异常并生成结构化诊断报告。

目的：诊断失败或卡住的 workflow，使用户能够了解根因并采取纠正措施。
输出：法证报告保存到 `.planning/forensics/`，内联展示，可选创建 issue。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/forensics.md
</execution_context>

<context>
**数据来源：**
- `git log`（最近的提交、模式、时间间隔）
- `git status` / `git diff`（未提交的工作、冲突）
- `.planning/STATE.md`（当前位置、会话历史）
- `.planning/ROADMAP.md`（phase 范围和进度）
- `.planning/phases/*/`（PLAN.md、SUMMARY.md、VERIFICATION.md、CONTEXT.md）
- `.planning/reports/SESSION_REPORT.md`（上次会话结果）

**用户输入：**
- 问题描述：$ARGUMENTS（可选——未提供时将询问）
</context>

<process>
读取并执行 forensics workflow，来自 @~/.claude/get-shit-done/workflows/forensics.md，端到端执行。
</process>

<success_criteria>
- 已从所有可用数据来源收集证据
- 已检查至少 4 种异常类型（卡住循环、缺失产物、放弃的工作、崩溃/中断）
- 结构化法证报告已写入 `.planning/forensics/report-{timestamp}.md`
- 报告已内联展示，包含发现、异常和建议
- 提供深入分析的交互式调查选项
- 如果存在可操作的发现，提供创建 GitHub issue 选项
</success_criteria>

<critical_rules>
- **只读调查：** 在取证过程中不要修改项目源文件。仅写入法证报告和更新 STATE.md 会话跟踪。
- **脱敏处理：** 从报告和 issue 中剥离绝对路径、API 密钥、令牌。
- **基于证据：** 每个异常必须引用特定的提交、文件或状态数据。
- **无证据不做推测：** 如果数据不足，如实说明——不要编造根因。
</critical_rules>
