# Continue-Here 模板

复制并填充此结构到 `.planning/phases/XX-name/.continue-here.md`：

```yaml
---
phase: XX-name
task: 3
total_tasks: 7
status: in_progress
last_updated: 2025-01-15T14:30:00Z
---
```

```markdown
<current_state>
[我们当前在哪里？当前上下文是什么？]
</current_state>

<completed_work>
[本次 session 完成了什么 - 具体说明]

- Task 1：[名称] - 已完成
- Task 2：[名称] - 已完成
- Task 3：[名称] - 进行中，[已完成的部分]
</completed_work>

<remaining_work>
[本 phase 还剩什么]

- Task 3：[名称] - [剩余工作]
- Task 4：[名称] - 未开始
- Task 5：[名称] - 未开始
</remaining_work>

<decisions_made>
[关键决策及原因 - 避免下次 session 重新讨论]

- 决定使用 [X] 因为 [原因]
- 选择 [方案] 而非 [替代方案] 因为 [原因]
</decisions_made>

<blockers>
[卡住的或等待外部因素的事项]

- [阻塞 1]：[状态/变通方案]
</blockers>

<context>
[心理状态、"感觉"、任何有助于顺利恢复的内容]

[你在想什么？计划是什么？
这是 "准确从离开的地方继续" 的上下文。]
</context>

<next_action>
[恢复时要做的第一件事]

从这里开始：[具体操作]
</next_action>
```

<yaml_fields>
必需的 YAML frontmatter：

- `phase`：目录名称（例如 `02-authentication`）
- `task`：当前 task 编号
- `total_tasks`：phase 中的 task 总数
- `status`：`in_progress`、`blocked`、`almost_done`
- `last_updated`：ISO 时间戳
</yaml_fields>

<guidelines>
- 足够具体，让新的 Claude 实例能立即理解
- 包含决策的 WHY，而不仅仅是什么
- `<next_action>` 应该无需阅读其他内容即可执行
- 此文件在恢复后被删除 — 它不是永久存储
</guidelines>
