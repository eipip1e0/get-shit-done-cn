---
name: gsd:debug
description: 跨上下文重置的系统化调试与持久状态
argument-hint: [问题描述]
allowed-tools:
  - Read
  - Bash
  - Task
  - AskUserQuestion
---

<objective>
使用科学方法和 subagent 隔离来调试问题。

**编排器角色：** 收集症状，生成 gsd-debugger agent，处理检查点，生成延续。

**为什么使用 subagent：** 调查会快速消耗上下文（读取文件、形成假设、测试）。每次调查使用全新的 200k 上下文。主上下文保持精简以用于用户交互。
</objective>

<available_agent_types>
有效的 GSD subagent 类型（使用确切名称——不要回退到 'general-purpose'）：
- gsd-debugger — 诊断和修复问题
</available_agent_types>

<context>
用户的问题：$ARGUMENTS

检查活跃会话：
```bash
ls .planning/debug/*.md 2>/dev/null | grep -v resolved | head -5
```
</context>

<process>

## 0. 初始化上下文

```bash
INIT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" state load)
if [[ "$INIT" == @file:* ]]; then INIT=$(cat "${INIT#@file:}"); fi
```

从 init JSON 中提取 `commit_docs`。解析 debugger 模型：
```bash
debugger_model=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" resolve-model gsd-debugger --raw)
```

## 1. 检查活跃会话

如果存在活跃会话且没有 $ARGUMENTS：
- 列出会话及其状态、假设、下一步操作
- 用户选择编号恢复或描述新问题

如果提供了 $ARGUMENTS 或用户描述了新问题：
- 继续症状收集

## 2. 收集症状（如果是新问题）

对每个问题使用 AskUserQuestion：

1. **期望行为** — 应该发生什么？
2. **实际行为** — 实际发生了什么？
3. **错误消息** — 有错误吗？（粘贴或描述）
4. **时间线** — 什么时候开始的？以前正常工作过吗？
5. **复现** — 如何触发？

全部收集完毕后，确认准备调查。

## 3. 生成 gsd-debugger Agent

填充 prompt 并生成：

```markdown
<objective>
调查问题：{slug}

**摘要：** {trigger}
</objective>

<symptoms>
expected: {expected}
actual: {actual}
errors: {errors}
reproduction: {reproduction}
timeline: {timeline}
</symptoms>

<mode>
symptoms_prefilled: true
goal: find_and_fix
</mode>

<debug_file>
创建: .planning/debug/{slug}.md
</debug_file>
```

```
Task(
  prompt=filled_prompt,
  subagent_type="gsd-debugger",
  model="{debugger_model}",
  description="Debug {slug}"
)
```

## 4. 处理 Agent 返回

**如果 `## ROOT CAUSE FOUND`：**
- 展示根因和证据摘要
- 提供选项：
  - "立即修复" — 生成修复 subagent
  - "规划修复" — 建议 /gsd:plan-phase --gaps
  - "手动修复" — 完成

**如果 `## CHECKPOINT REACHED`：**
- 向用户展示检查点详情
- 获取用户响应
- 如果检查点类型为 `human-verify`：
  - 如果用户确认已修复：继续使 agent 完成/解决/归档
  - 如果用户报告问题：继续使 agent 回到调查/修复
- 生成延续 agent（参见步骤 5）

**如果 `## INVESTIGATION INCONCLUSIVE`：**
- 展示已检查和排除的内容
- 提供选项：
  - "继续调查" — 使用额外上下文生成新 agent
  - "手动调查" — 完成
  - "添加更多上下文" — 收集更多症状，再次生成

## 5. 生成延续 Agent（检查点后）

当用户响应检查点后，生成新 agent：

```markdown
<objective>
继续调试 {slug}。证据在 debug 文件中。
</objective>

<prior_state>
<files_to_read>
- .planning/debug/{slug}.md（调试会话状态）
</files_to_read>
</prior_state>

<checkpoint_response>
**类型：** {checkpoint_type}
**响应：** {user_response}
</checkpoint_response>

<mode>
goal: find_and_fix
</mode>
```

```
Task(
  prompt=continuation_prompt,
  subagent_type="gsd-debugger",
  model="{debugger_model}",
  description="Continue debug {slug}"
)
```

</process>

<success_criteria>
- [ ] 已检查活跃会话
- [ ] 已收集症状（如果是新问题）
- [ ] 已生成带有上下文的 gsd-debugger
- [ ] 检查点已正确处理
- [ ] 修复前已确认根因
</success_criteria>
