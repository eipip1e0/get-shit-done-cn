# 讨论日志模板

用于 `.planning/phases/XX-name/{phase_num}-DISCUSSION-LOG.md` 的模板 — discuss-phase 问答 session 的审计跟踪。

**目的：** 决策的软件审计跟踪。捕获所有考虑的选项，而不仅仅是选中的。与 CONTEXT.md 分开，后者是下游 agents 使用的实现产物。

**不供 LLM 消费。** 此文件不应在 `<files_to_read>` 块或 agent prompts 中被引用。

## 格式

```markdown
# Phase [X]: [名称] - 讨论日志

> **仅供审计。** 不要用作 planning、research 或 execution agents 的输入。
> 决策捕获在 CONTEXT.md 中 — 此日志保留考虑过的替代方案。

**日期：** [ISO 日期]
**Phase：** [phase 编号]-[phase 名称]
**讨论领域：** [逗号分隔列表]

---

## [领域 1 名称]

| 选项 | 描述 | 已选择 |
|------|------|--------|
| [选项 1] | [简要描述] | |
| [选项 2] | [简要描述] | ✓ |
| [选项 3] | [简要描述] | |

**用户的选择：** [选定的选项或原始自由文本回复]
**备注：** [讨论期间提供的任何澄清或理由]

---

## [领域 2 名称]

...

---

## Claude 自行决定

[委托给 Claude 判断的领域 — 列出推迟的内容及原因]

## 延迟的想法

[提及但不在本 phase 范围内的想法]

---

*Phase: XX-name*
*讨论日志生成日期: [date]*
```

## 规则

- 在每个 discuss-phase session 结束时自动生成
- 包含所有考虑的选项，而不仅仅是选中的
- 包含用户的自由格式备注和澄清
- 明确标记为仅供审计，不是实现产物
- 不干扰 CONTEXT.md 生成或下游 agent 行为
- 与 CONTEXT.md 在同一个 git commit 中提交
