# Planner Subagent Prompt 模板

用于生成 gsd-planner agent 的模板。agent 包含所有 planning 专业知识 — 此模板仅提供 planning 上下文。

---

## 模板

```markdown
<planning_context>

**Phase：** {phase_number}
**模式：** {standard | gap_closure}

**项目状态：**
@.planning/STATE.md

**Roadmap：**
@.planning/ROADMAP.md

**Requirements（如存在）：**
@.planning/REQUIREMENTS.md

**Phase Context（如存在）：**
@.planning/phases/{phase_dir}/{phase_num}-CONTEXT.md

**Research（如存在）：**
@.planning/phases/{phase_dir}/{phase_num}-RESEARCH.md

**Gap Closure（如为 --gaps 模式）：**
@.planning/phases/{phase_dir}/{phase_num}-VERIFICATION.md
@.planning/phases/{phase_dir}/{phase_num}-UAT.md

</planning_context>

<downstream_consumer>
输出供 /gsd:execute-phase 消费
Plans 必须是可执行的 prompts，包含：
- Frontmatter（wave, depends_on, files_modified, autonomous）
- XML 格式的 Tasks
- 验证标准
- 用于目标逆向验证的 must_haves
</downstream_consumer>

<quality_gate>
返回 PLANNING COMPLETE 前：
- [ ] PLAN.md 文件已创建在 phase 目录中
- [ ] 每个 plan 有有效的 frontmatter
- [ ] Tasks 具体且可操作
- [ ] 依赖关系正确识别
- [ ] 为并行执行分配了 waves
- [ ] must_haves 从 phase 目标派生
</quality_gate>
```

---

## 占位符

| 占位符 | 来源 | 示例 |
|--------|------|------|
| `{phase_number}` | 来自 roadmap/参数 | `5` 或 `2.1` |
| `{phase_dir}` | Phase 目录名 | `05-user-profiles` |
| `{phase}` | Phase 前缀 | `05` |
| `{standard \| gap_closure}` | 模式标志 | `standard` |

---

## 用法

**来自 /gsd:plan-phase（标准模式）：**
```python
Task(
  prompt=filled_template,
  subagent_type="gsd-planner",
  description="Plan Phase {phase}"
)
```

**来自 /gsd:plan-phase --gaps（gap closure 模式）：**
```python
Task(
  prompt=filled_template,  # 带 mode: gap_closure
  subagent_type="gsd-planner",
  description="Plan gaps for Phase {phase}"
)
```

---

## 续接

对于 checkpoint，用以下内容生成新的 agent：

```markdown
<objective>
继续规划 Phase {phase_number}: {phase_name}
</objective>

<prior_state>
Phase 目录：@.planning/phases/{phase_dir}/
现有 plans：@.planning/phases/{phase_dir}/*-PLAN.md
</prior_state>

<checkpoint_response>
**类型：** {checkpoint_type}
**回复：** {user_response}
</checkpoint_response>

<mode>
继续：{standard | gap_closure}
</mode>
```

---

**注意：** Planning 方法论、task 拆分、依赖分析、wave 分配、TDD 检测和目标逆向派生都已内置于 gsd-planner agent 中。此模板仅传递上下文。
