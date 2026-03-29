<purpose>
通过汇总 phase 验证、检查跨 phase 集成和评估需求覆盖，验证 milestone 是否达成其完成定义。读取现有 VERIFICATION.md 文件（在 execute-phase 期间已验证的 phases），汇总技术债务和延期差距，然后生成集成检查器以检查跨 phase 连接。
</purpose>

<required_reading>
在开始之前，读取调用 prompt 的 execution_context 中引用的所有文件。
</required_reading>

<available_agent_types>
有效的 GSD subagent 类型（使用确切名称——不要回退到 'general-purpose'）：
- gsd-integration-checker — 检查跨 phase 集成
</available_agent_types>

<process>

## 0. 初始化 Milestone 上下文

```bash
INIT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init milestone-op)
if [[ "$INIT" == @file:* ]]; then INIT=$(cat "${INIT#@file:}"); fi
AGENT_SKILLS_CHECKER=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" agent-skills gsd-integration-checker 2>/dev/null)
```

从 init JSON 中提取：`milestone_version`、`milestone_name`、`phase_count`、`completed_phases`、`commit_docs`。

解析集成检查器模型：
```bash
integration_checker_model=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" resolve-model gsd-integration-checker --raw)
```

## 1. 确定 Milestone 范围

```bash
# 获取 milestone 中的 phases（按数字排序，支持小数）
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" phases list
```

- 从参数解析版本或从 ROADMAP.md 检测当前版本
- 识别范围内所有 phase 目录
- 从 ROADMAP.md 提取 milestone 完成定义
- 从 REQUIREMENTS.md 提取映射到此 milestone 的需求

## 2. 读取所有 Phase 验证

对每个 phase 目录，读取 VERIFICATION.md：

```bash
# 对每个 phase，使用 find-phase 解析目录（处理已归档的 phases）
PHASE_INFO=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" find-phase 01 --raw)
# 从 JSON 中提取目录，然后从该目录读取 VERIFICATION.md
# 对 ROADMAP.md 中的每个 phase 编号重复
```

从每个 VERIFICATION.md 中提取：
- **状态：** passed | gaps_found
- **关键差距：**（如有——这些是阻塞项）
- **非关键差距：** 技术债务、延期项、警告
- **发现的反模式：** TODOs、stubs、placeholders
- **需求覆盖：** 哪些需求已满足/被阻塞

如果 phase 缺少 VERIFICATION.md，标记为"未验证 phase"——这是阻塞项。

## 3. 生成集成检查器

收集 phase 上下文后：

从 REQUIREMENTS.md 追溯表中提取 `MILESTONE_REQ_IDS`——分配给此 milestone 中 phases 的所有 REQ-IDs。

```
Task(
  prompt="检查跨 phase 集成和 E2E 流程。

Phases: {phase_dirs}
Phase 导出: {来自 SUMMARYs}
API 路由: {创建的路由}

Milestone 需求：
{MILESTONE_REQ_IDS — 列出每个 REQ-ID 的描述和分配的 phase}

必须将每个集成发现映射到受影响的需求 ID（如适用）。

验证跨 phase 连接和 E2E 用户流程。
${AGENT_SKILLS_CHECKER}",
  subagent_type="gsd-integration-checker",
  model="{integration_checker_model}"
)
```

## 4. 收集结果

合并：
- Phase 级差距和技术债务（来自步骤 2）
- 集成检查器的报告（连接差距、中断的流程）

## 5. 检查需求覆盖（三源交叉引用）

必须对每个需求交叉引用三个独立来源：

### 5a. 解析 REQUIREMENTS.md 追溯表

从追溯表中提取映射到 milestone phases 的所有 REQ-IDs：
- 需求 ID、描述、分配的 phase、当前状态、勾选状态（`[x]` vs `[ ]`）

### 5b. 解析 Phase VERIFICATION.md 需求表

对每个 phase 的 VERIFICATION.md，提取展开的需求表：
- 需求 | 来源计划 | 描述 | 状态 | 证据
- 将每个条目映射回其 REQ-ID

### 5c. 提取 SUMMARY.md Frontmatter 交叉检查

对每个 phase 的 SUMMARY.md，从 YAML frontmatter 中提取 `requirements-completed`：
```bash
for summary in .planning/phases/*-*/*-SUMMARY.md; do
  [ -e "$summary" ] || continue
  node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" summary-extract "$summary" --fields requirements_completed --pick requirements_completed
done
```

### 5d. 状态判定矩阵

对每个 REQ-ID，使用所有三个来源确定状态：

| VERIFICATION.md 状态 | SUMMARY Frontmatter | REQUIREMENTS.md | → 最终状态 |
|---------------------|---------------------|-----------------|-----------|
| passed              | listed              | `[x]`           | **satisfied** |
| passed              | listed              | `[ ]`           | **satisfied**（更新复选框） |
| passed              | missing             | any             | **partial**（手动验证） |
| gaps_found          | any                 | any             | **unsatisfied** |
| missing             | listed              | any             | **partial**（验证差距） |
| missing             | missing             | any             | **unsatisfied** |

### 5e. FAIL 门控和孤立检测

**必需：** 任何 `unsatisfied` 需求必须强制 milestone 审计为 `gaps_found` 状态。

**孤立检测：** 存在于 REQUIREMENTS.md 追溯表但不在任何 phase VERIFICATION.md 中的需求必须标记为孤立。孤立需求视为 `unsatisfied`——它们被分配但从未被任何 phase 验证。

## 5.5. Nyquist 合规性发现

如果 `workflow.nyquist_validation` 显式为 `false` 则跳过（不存在 = 启用）。

```bash
NYQUIST_CONFIG=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" config-get workflow.nyquist_validation --raw 2>/dev/null)
```

如果为 `false`：完全跳过。

对每个 phase 目录，检查 `*-VALIDATION.md`。如果存在，解析 frontmatter（`nyquist_compliant`、`wave_0_complete`）。

按 phase 分类：

| 状态 | 条件 |
|------|------|
| COMPLIANT | `nyquist_compliant: true` 且所有任务为绿色 |
| PARTIAL | VALIDATION.md 存在，`nyquist_compliant: false` 或有红色/待处理 |
| MISSING | 无 VALIDATION.md |

添加到审计 YAML：`nyquist: { compliant_phases, partial_phases, missing_phases, overall }`

仅为发现——从不自动调用 `/gsd:validate-phase`。

## 6. 汇总到 v{version}-MILESTONE-AUDIT.md

创建 `.planning/v{version}-v{version}-MILESTONE-AUDIT.md`：

```yaml
---
milestone: {version}
audited: {timestamp}
status: passed | gaps_found | tech_debt
scores:
  requirements: N/M
  phases: N/M
  integration: N/M
  flows: N/M
gaps:  # 关键阻塞项
  requirements:
    - id: "{REQ-ID}"
      status: "unsatisfied | partial | orphaned"
      phase: "{分配的 phase}"
      claimed_by_plans: ["{引用此需求的计划文件}"]
      completed_by_plans: ["{SUMMARY 标记为完成的计划文件}"]
      verification_status: "passed | gaps_found | missing | orphaned"
      evidence: "{具体证据或缺失证据}"
  integration: [...]
  flows: [...]
tech_debt:  # 非关键，延期
  - phase: 01-auth
    items:
      - "TODO: 添加速率限制"
      - "警告：无密码强度验证"
  - phase: 03-dashboard
    items:
      - "延期：移动端响应式布局"
---
```

加上完整的 markdown 报告，包含需求、phases、集成、技术债务的表格。

**状态值：**
- `passed` — 所有需求满足，无关键差距，最小技术债务
- `gaps_found` — 存在关键阻塞项
- `tech_debt` — 无阻塞项但累积的延期项需要审查

## 7. 展示结果

按状态路由（参见 `<offer_next>`）。

</process>

<offer_next>
直接输出此 markdown（不作为代码块）。根据状态路由：

---

**如果 passed：**

## ✓ Milestone {version} — 审计通过

**评分：** {N}/{M} 需求已满足
**报告：** .planning/v{version}-MILESTONE-AUDIT.md

所有需求已覆盖。跨 phase 集成已验证。E2E 流程完整。

───────────────────────────────────────────────────────────────

## ▶ 下一步

**完成 milestone** — 归档并标记

/gsd:complete-milestone {version}

<sub>先 /clear → 刷新上下文窗口</sub>

───────────────────────────────────────────────────────────────

---

**如果 gaps_found：**

## ⚠ Milestone {version} — 发现差距

**评分：** {N}/{M} 需求已满足
**报告：** .planning/v{version}-MILESTONE-AUDIT.md

### 未满足的需求

{对每个未满足的需求：}
- **{REQ-ID}: {描述}**（Phase {X}）
  - {原因}

### 跨 Phase 问题

{对每个集成差距：}
- **{from} → {to}:** {问题}

### 中断的流程

{对每个流程差距：}
- **{流程名称：}** 在 {步骤} 中断

### Nyquist 覆盖

| Phase | VALIDATION.md | 合规 | 操作 |
|-------|---------------|------|------|
| {phase} | 存在/缺失 | true/false/partial | `/gsd:validate-phase {N}` |

需要验证的 phases：对每个标记的 phase 运行 `/gsd:validate-phase {N}`。

───────────────────────────────────────────────────────────────

## ▶ 下一步

**规划差距关闭** — 创建 phases 以完成 milestone

/gsd:plan-milestone-gaps

<sub>先 /clear → 刷新上下文窗口</sub>

───────────────────────────────────────────────────────────────

**也可用：**
- cat .planning/v{version}-MILESTONE-AUDIT.md — 查看完整报告
- /gsd:complete-milestone {version} — 无论如何继续（接受技术债务）

───────────────────────────────────────────────────────────────

---

**如果 tech_debt（无阻塞项但有累积债务）：**

## ⚡ Milestone {version} — 技术债务审查

**评分：** {N}/{M} 需求已满足
**报告：** .planning/v{version}-MILESTONE-AUDIT.md

所有需求已满足。无关键阻塞项。累积的技术债务需要审查。

### 按 Phase 的技术债务

{对每个有债务的 phase：}
**Phase {X}: {名称}**
- {项 1}
- {项 2}

### 总计：{M} 个 phase 中有 {N} 项

───────────────────────────────────────────────────────────────

## ▶ 选项

**A. 完成 milestone** — 接受债务，在 backlog 中跟踪

/gsd:complete-milestone {version}

**B. 规划清理 phase** — 在完成前处理债务

/gsd:plan-milestone-gaps

<sub>先 /clear → 刷新上下文窗口</sub>

───────────────────────────────────────────────────────────────
</offer_next>

<success_criteria>
- [ ] 已识别 milestone 范围
- [ ] 已读取所有 phase VERIFICATION.md 文件
- [ ] 已提取每个 phase 的 SUMMARY.md `requirements-completed` frontmatter
- [ ] 已解析 REQUIREMENTS.md 追溯表中的所有 milestone REQ-IDs
- [ ] 已完成三源交叉引用（VERIFICATION + SUMMARY + 追溯）
- [ ] 已检测孤立需求（在追溯中但不在任何 VERIFICATION 中）
- [ ] 已汇总技术债务和延期差距
- [ ] 已生成集成检查器并传入 milestone 需求 IDs
- [ ] 已创建包含结构化需求差距对象的 v{version}-MILESTONE-AUDIT.md
- [ ] 已强制执行 FAIL 门控——任何未满足需求强制 gaps_found 状态
- [ ] 已扫描所有 milestone phases 的 Nyquist 合规性（如启用）
- [ ] 已标记缺少 VALIDATION.md 的 phases 并建议 validate-phase
- [ ] 已展示结果和可操作的下一步
</success_criteria>
