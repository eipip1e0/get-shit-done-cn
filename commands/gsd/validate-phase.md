---
name: gsd:validate-phase
description: 回顾性审计并填补已完成 phase 的 Nyquist 验证差距
argument-hint: "[phase 编号]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Bash
  - Glob
  - Grep
  - Task
  - AskUserQuestion
---
<objective>
审计已完成 phase 的 Nyquist 验证覆盖度。三种状态：
- (A) VALIDATION.md 存在——审计并填补差距
- (B) 无 VALIDATION.md，SUMMARY.md 存在——从产物重建
- (C) Phase 未执行——带指导退出

输出：更新的 VALIDATION.md + 生成的测试文件。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/validate-phase.md
</execution_context>

<context>
Phase: $ARGUMENTS——可选，默认为最后一个已完成的 phase。
</context>

<process>
执行 @~/.claude/get-shit-done/workflows/validate-phase.md。
保留所有 workflow 关卡。
</process>
