---
name: gsd:add-tests
description: 基于 UAT 标准和实现为已完成的 phase 生成测试
argument-hint: "<phase> [附加指令]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Bash
  - Glob
  - Grep
  - Task
  - AskUserQuestion
argument-instructions: |
  将参数解析为 phase 编号（整数、小数或字母后缀），加上可选的自由文本指令。
  示例: /gsd:add-tests 12
  示例: /gsd:add-tests 12 focus on edge cases in the pricing module
---
<objective>
为已完成的 phase 生成单元测试和 E2E 测试，使用其 SUMMARY.md、CONTEXT.md 和 VERIFICATION.md 作为规范。

分析实现文件，将其分类为 TDD（单元）、E2E（浏览器）或跳过类别，展示测试计划供用户批准，然后按照 RED-GREEN 规范生成测试。

输出：测试文件以 `test(phase-{N}): add unit and E2E tests from add-tests command` 为提交信息提交。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/add-tests.md
</execution_context>

<context>
Phase: $ARGUMENTS

@.planning/STATE.md
@.planning/ROADMAP.md
</context>

<process>
执行 add-tests workflow，来自 @~/.claude/get-shit-done/workflows/add-tests.md，端到端执行。
保留所有 workflow 关卡（分类审批、测试计划审批、RED-GREEN 验证、差距报告）。
</process>
