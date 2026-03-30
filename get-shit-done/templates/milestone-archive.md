# Milestone 归档模板

此模板由 complete-milestone workflow 使用，用于在 `.planning/milestones/` 中创建归档文件。

---

## 文件模板

# Milestone v{{VERSION}}: {{MILESTONE_NAME}}

**状态：** ✅ 已发布 {{DATE}}
**Phases：** {{PHASE_START}}-{{PHASE_END}}
**总 Plans 数：** {{TOTAL_PLANS}}

## 概述

{{MILESTONE_DESCRIPTION}}

## Phases

{{PHASES_SECTION}}

[对于此 milestone 中的每个 phase，包含：]

### Phase {{PHASE_NUM}}: {{PHASE_NAME}}

**目标**: {{PHASE_GOAL}}
**依赖**: {{DEPENDS_ON}}
**Plans**: {{PLAN_COUNT}} 个 plans

Plans:

- [x] {{PHASE}}-01: {{PLAN_DESCRIPTION}}
- [x] {{PHASE}}-02: {{PLAN_DESCRIPTION}}
      [... 所有 plans ...]

**详情：**
{{PHASE_DETAILS_FROM_ROADMAP}}

**对于小数 phase，包含 (INSERTED) 标记：**

### Phase 2.1: 紧急安全补丁 (INSERTED)

**目标**: 修复认证绕过漏洞
**依赖**: Phase 2
**Plans**: 1 个 plan

Plans:

- [x] 02.1-01: 修复认证漏洞

**详情：**
{{PHASE_DETAILS_FROM_ROADMAP}}

---

## Milestone 汇总

**小数 Phases：**

- Phase 2.1：紧急安全补丁（在 Phase 2 后插入以修复紧急问题）
- Phase 5.1：性能热修复（在 Phase 5 后插入以修复生产问题）

**关键决策：**
{{DECISIONS_FROM_PROJECT_STATE}}
[示例：]

- 决策：使用 ROADMAP.md 拆分（理由：恒定上下文成本）
- 决策：小数 phase 编号（理由：清晰的插入语义）

**已解决的问题：**
{{ISSUES_RESOLVED_DURING_MILESTONE}}
[示例：]

- 修复 100+ phase 时的上下文溢出
- 解决 phase 插入混淆

**延迟的问题：**
{{ISSUES_DEFERRED_TO_LATER}}
[示例：]

- PROJECT-STATE.md 分层（推迟到决策超过 300 时）

**产生的技术债务：**
{{SHORTCUTS_NEEDING_FUTURE_WORK}}
[示例：]

- 某些 workflow 仍有硬编码路径（在 Phase 5 中修复）

---

_当前项目状态请见 .planning/ROADMAP.md_

---

## 使用指南

<guidelines>
**何时创建 milestone 归档：**
- 完成 milestone 中的所有 phase 后（v1.0、v1.1、v2.0 等）
- 由 complete-milestone workflow 触发
- 在规划下一个 milestone 工作之前

**如何填充模板：**

- 用实际值替换 {{PLACEHOLDERS}}
- 从 ROADMAP.md 提取 phase 详情
- 用 (INSERTED) 标记记录小数 phase
- 从 PROJECT-STATE.md 或 SUMMARY 文件中包含关键决策
- 列出已解决 vs 延迟的问题
- 捕获技术债务供未来参考

**归档位置：**

- 保存到 `.planning/milestones/v{VERSION}-{NAME}.md`
- 示例：`.planning/milestones/v1.0-mvp.md`

**归档后：**

- 更新 ROADMAP.md，将已完成的 milestone 折叠到 `<details>` 标签中
- 更新 PROJECT.md 为 brownfield 格式并添加 Current State 部分
- 在下一个 milestone 中继续 phase 编号（永不从 01 重新开始）
  </guidelines>
