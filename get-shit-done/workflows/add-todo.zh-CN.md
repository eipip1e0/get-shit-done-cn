<purpose>
在 GSD session 中浮现的想法、任务或问题，捕获为结构化的 todo 以供后续工作。实现"想法→捕获→继续"的流程，不丢失上下文。
</purpose>

<required_reading>
在开始之前，读取调用 prompt 的 execution_context 中引用的所有文件。
</required_reading>

<process>

<step name="init_context">
加载 todo 上下文：

```bash
INIT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init todos)
if [[ "$INIT" == @file:* ]]; then INIT=$(cat "${INIT#@file:}"); fi
```

从 init JSON 中提取：`commit_docs`、`date`、`timestamp`、`todo_count`、`todos`、`pending_dir`、`todos_dir_exists`。

确保目录存在：
```bash
mkdir -p .planning/todos/pending .planning/todos/done
```

注意 todos 数组中的现有区域，以便在 infer_area 步骤中保持一致。
</step>

<step name="extract_content">
**带参数时：** 用作标题/焦点。
- `/gsd:add-todo 添加 auth token 刷新` → 标题 = "添加 auth token 刷新"

**不带参数时：** 分析最近的对话以提取：
- 讨论的具体问题、想法或任务
- 提及的相关文件路径
- 技术细节（错误消息、行号、约束）

制定：
- `title`：3-10 个词的描述性标题（首选动作动词）
- `problem`：出了什么问题或为什么需要这个
- `solution`：方法提示或只是想法时写 "TBD"
- `files`：来自对话的相关路径及行号
</step>

<step name="infer_area">
从文件路径推断区域：

| 路径模式 | 区域 |
|----------|------|
| `src/api/*`、`api/*` | `api` |
| `src/components/*`、`src/ui/*` | `ui` |
| `src/auth/*`、`auth/*` | `auth` |
| `src/db/*`、`database/*` | `database` |
| `tests/*`、`__tests__/*` | `testing` |
| `docs/*` | `docs` |
| `.planning/*` | `planning` |
| `scripts/*`、`bin/*` | `tooling` |
| 无文件或不明确 | `general``

如果步骤 2 中有类似的匹配，使用现有区域。
</step>

<step name="check_duplicates">
```bash
# 在现有 todos 中搜索标题中的关键词
grep -l -i "[标题中的关键词]" .planning/todos/pending/*.md 2>/dev/null || true
```

如果发现潜在重复：
1. 读取现有 todo
2. 比较范围

如果重叠，使用 AskUserQuestion：
- header: "重复？"
- question: "存在类似 todo：[标题]。你想怎么做？"
- options:
  - "跳过" — 保留现有 todo
  - "替换" — 用新上下文更新现有 todo
  - "仍然添加" — 创建为单独的 todo
</step>

<step name="create_file">
使用 init 上下文中的值：`timestamp` 和 `date` 已可用。

为标题生成 slug：
```bash
slug=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" generate-slug "$title" --raw)
```

写入 `.planning/todos/pending/${date}-${slug}.md`：

```markdown
---
created: [timestamp]
title: [title]
area: [area]
files:
  - [file:lines]
---

## Problem

[问题描述 — 足够的上下文让未来的 Claude 在数周后也能理解]

## Solution

[方法提示或 "TBD"]
```
</step>

<step name="update_state">
如果 `.planning/STATE.md` 存在：

1. 使用 init 上下文中的 `todo_count`（如果计数已更改则重新运行 `init todos`）
2. 更新 "## Accumulated Context" 下的 "### Pending Todos"
</step>

<step name="git_commit">
提交 todo 和任何更新的状态：

```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs: 捕获 todo - [title]" --files .planning/todos/pending/[filename] .planning/STATE.md
```

工具自动尊重 `commit_docs` 配置和 gitignore。

确认："已提交：docs: 捕获 todo - [title]"
</step>

<step name="confirm">
```
Todo 已保存：.planning/todos/pending/[filename]

  [title]
  区域：[area]
  文件：引用了 [count] 个

---

你想：

1. 继续当前工作
2. 添加另一个 todo
3. 查看所有 todos (/gsd:check-todos)
```
</step>

</process>

<success_criteria>
- [ ] 目录结构已存在
- [ ] Todo 文件已创建，包含有效的 frontmatter
- [ ] Problem 部分有足够的上下文供未来的 Claude 使用
- [ ] 未发现重复（已检查并解决）
- [ ] 区域与现有 todos 一致
- [ ] 如果 STATE.md 存在则已更新
- [ ] Todo 和状态已提交到 git
</success_criteria>
