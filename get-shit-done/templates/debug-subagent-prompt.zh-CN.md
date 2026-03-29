# Debug Subagent Prompt 模板

用于生成 gsd-debugger agent 的模板。agent 包含所有调试专业知识 — 此模板仅提供问题上下文。

---

## 模板

```markdown
<objective>
调查问题：{issue_id}

**摘要：** {issue_summary}
</objective>

<symptoms>
expected: {expected}
actual: {actual}
errors: {errors}
reproduction: {reproduction}
timeline: {timeline}
</symptoms>

<mode>
symptoms_prefilled: {true_or_false}
goal: {find_root_cause_only | find_and_fix}
</mode>

<debug_file>
创建：.planning/debug/{slug}.md
</debug_file>
```

---

## 占位符

| 占位符 | 来源 | 示例 |
|--------|------|------|
| `{issue_id}` | Orchestrator 分配 | `auth-screen-dark` |
| `{issue_summary}` | 用户描述 | `Auth 页面太暗` |
| `{expected}` | 来自症状 | `清晰看到 logo` |
| `{actual}` | 来自症状 | `屏幕很暗` |
| `{errors}` | 来自症状 | `控制台无错误` |
| `{reproduction}` | 来自症状 | `打开 /auth 页面` |
| `{timeline}` | 来自症状 | `最近部署后` |
| `{goal}` | Orchestrator 设置 | `find_and_fix` |
| `{slug}` | 生成 | `auth-screen-dark` |

---

## 用法

**来自 /gsd:debug：**
```python
Task(
  prompt=filled_template,
  subagent_type="gsd-debugger",
  description="Debug {slug}"
)
```

**来自 diagnose-issues（UAT）：**
```python
Task(prompt=template, subagent_type="gsd-debugger", description="Debug UAT-001")
```

---

## 续接

对于 checkpoint，用以下内容生成新的 agent：

```markdown
<objective>
继续调试 {slug}。证据在 debug 文件中。
</objective>

<prior_state>
Debug 文件：@.planning/debug/{slug}.md
</prior_state>

<checkpoint_response>
**类型：** {checkpoint_type}
**回复：** {user_response}
</checkpoint_response>

<mode>
goal: {goal}
</mode>
```
