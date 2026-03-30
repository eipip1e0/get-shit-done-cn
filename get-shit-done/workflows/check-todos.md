<purpose>
列出所有待处理的 todos，允许选择，加载所选 todo 的完整上下文，并路由到适当的操作。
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

从 init JSON 中提取：`todo_count`、`todos`、`pending_dir`。

如果 `todo_count` 为 0：
```
没有待处理的 todos。

Todos 在工作 session 中通过 /gsd:add-todo 捕获。

---

你想：

1. 继续当前 phase (/gsd:progress)
2. 现在添加 todo (/gsd:add-todo)
```

退出。
</step>

<step name="parse_filter">
检查参数中的区域过滤器：
- `/gsd:check-todos` → 显示全部
- `/gsd:check-todos api` → 仅过滤 area:api
</step>

<step name="list_todos">
使用 init 上下文中的 `todos` 数组（如果指定了区域则已过滤）。

解析并显示为编号列表：

```
待处理的 Todos：

1. 添加 auth token 刷新 (api, 2天前)
2. 修复模态框 z-index 问题 (ui, 1天前)
3. 重构数据库连接池 (database, 5小时前)

---

回复编号查看详情，或：
- `/gsd:check-todos [区域]` 按区域过滤
- `q` 退出
```

将时间格式化为自创建时间戳以来的相对时间。
</step>

<step name="handle_selection">
等待用户回复编号。

如果有效：加载选中的 todo，继续。
如果无效："无效选择。回复编号（1-[N]）或 `q` 退出。"
</step>

<step name="load_context">
完整读取 todo 文件。显示：

```
## [标题]

**区域：** [area]
**创建时间：** [date]（[相对时间]前）
**文件：** [列表或"无"]

### 问题
[problem 部分内容]

### 解决方案
[solution 部分内容]
```

如果 `files` 字段有条目，读取并简要总结每个文件。
</step>

<step name="check_roadmap">
检查是否有 roadmap（可使用 init progress 或直接检查文件存在）：

如果 `.planning/ROADMAP.md` 存在：
1. 检查 todo 的区域是否与即将到来的 phase 匹配
2. 检查 todo 的文件是否与某个 phase 的范围重叠
3. 记录匹配以供操作选项使用
</step>

<step name="offer_actions">
**如果 todo 映射到 roadmap phase：**

使用 AskUserQuestion：
- header: "操作"
- question: "此 todo 关联 Phase [N]：[名称]。你想怎么做？"
- options:
  - "现在处理" — 移至 done，开始工作
  - "添加到 phase 计划" — 在规划 Phase [N] 时包含
  - "头脑风暴方法" — 决定前先思考
  - "放回去" — 返回列表

**如果无 roadmap 匹配：**

使用 AskUserQuestion：
- header: "操作"
- question: "你想对此 todo 做什么？"
- options:
  - "现在处理" — 移至 done，开始工作
  - "创建 phase" — 用此范围运行 /gsd:add-phase
  - "头脑风暴方法" — 决定前先思考
  - "放回去" — 返回列表
</step>

<step name="execute_action">
**现在处理：**
```bash
mv ".planning/todos/pending/[filename]" ".planning/todos/done/"
```
更新 STATE.md todo 计数。展示问题/解决方案上下文。开始工作或询问如何继续。

**添加到 phase 计划：**
在 phase 规划笔记中记录 todo 引用。保留在 pending 中。返回列表或退出。

**创建 phase：**
显示：`/gsd:add-phase [来自 todo 的描述]`
保留在 pending 中。用户在新上下文中运行命令。

**头脑风暴方法：**
保留在 pending 中。开始关于问题和方法的讨论。

**放回去：**
返回到 list_todos 步骤。
</step>

<step name="update_state">
任何更改 todo 计数的操作后：

重新运行 `init todos` 获取更新后的计数，然后更新 STATE.md 的 "### Pending Todos" 部分（如果存在）。
</step>

<step name="git_commit">
如果 todo 被移至 done/，提交变更：

```bash
git rm --cached .planning/todos/pending/[filename] 2>/dev/null || true
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs: 开始处理 todo - [title]" --files .planning/todos/done/[filename] .planning/STATE.md
```

工具自动尊重 `commit_docs` 配置和 gitignore。

确认："已提交：docs: 开始处理 todo - [title]"
</step>

</process>

<success_criteria>
- [ ] 所有待处理的 todos 已列出，包含标题、区域、时间
- [ ] 如果指定了区域过滤器则已应用
- [ ] 已加载所选 todo 的完整上下文
- [ ] 已检查 roadmap 上下文以匹配 phase
- [ ] 已提供适当的操作选项
- [ ] 已执行所选操作
- [ ] 如果 todo 计数变更则已更新 STATE.md
- [ ] 如果 todo 移至 done/ 则变更已提交到 git
</success_criteria>
