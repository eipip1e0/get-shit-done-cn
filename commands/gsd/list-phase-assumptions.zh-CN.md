---
name: gsd:list-phase-assumptions
description: 在规划前展示 Claude 对 phase 方法的假设
argument-hint: "[phase]"
allowed-tools:
  - Read
  - Bash
  - Grep
  - Glob
---

<objective>
分析一个 phase 并展示 Claude 关于技术方法、实现顺序、范围边界、风险区域和依赖关系的假设。

目的：帮助用户在规划开始之前了解 Claude 的想法——以便在假设错误时尽早进行方向修正。
输出：仅会话输出（不创建文件）——以"你觉得怎么样？"提示结束
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/list-phase-assumptions.md
</execution_context>

<context>
Phase 编号：$ARGUMENTS（必填）

项目状态和 roadmap 在 workflow 内使用定向读取加载。
</context>

<process>
1. 验证 phase 编号参数（缺失或无效时报错）
2. 检查 phase 是否存在于 roadmap 中
3. 按照 list-phase-assumptions.md workflow 执行：
   - 分析 roadmap 描述
   - 展示关于以下方面的假设：技术方法、实现顺序、范围、风险、依赖
   - 清晰地展示假设
   - 提示"你觉得怎么样？"
4. 收集反馈并提供后续步骤
</process>

<success_criteria>

- Phase 已针对 roadmap 验证
- 已在五个领域展示假设
- 已提示用户提供反馈
- 用户了解后续步骤（讨论上下文、规划 phase 或纠正假设）
  </success_criteria>
