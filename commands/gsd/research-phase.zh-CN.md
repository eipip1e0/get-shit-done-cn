---
name: gsd:research-phase
description: 研究如何实现一个 phase（独立命令——通常改用 /gsd:plan-phase）
argument-hint: "[phase]"
allowed-tools:
  - Read
  - Bash
  - Task
---

<objective>
研究如何实现一个 phase。生成带有 phase 上下文的 gsd-phase-researcher agent。

**注意：** 这是一个独立研究命令。对于大多数 workflow，使用 `/gsd:plan-phase`，它会自动集成研究。

**在以下场景使用此命令：**
- 你想先研究而暂不规划
- 规划完成后你想重新研究
- 你需要调查后再决定 phase 是否可行

**编排器角色：** 解析 phase、验证 roadmap、检查已有研究、收集上下文、生成 researcher agent、展示结果。

**为什么使用 subagent：** 研究会快速消耗上下文（WebSearch、Context7 查询、源验证）。每次调查使用全新的 200k 上下文。主上下文保持精简以用于用户交互。
</objective>

<available_agent_types>
有效的 GSD subagent 类型（使用确切名称——不要回退到 'general-purpose'）：
- gsd-phase-researcher — 研究 phase 的技术方法
</available_agent_types>

<context>
Phase 编号：$ARGUMENTS（必填）

在任何目录查找之前，先在步骤 1 中规范化 phase 输入。
</context>

<process>

## 0. 初始化上下文

```bash
INIT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init phase-op "$ARGUMENTS")
if [[ "$INIT" == @file:* ]]; then INIT=$(cat "${INIT#@file:}"); fi
```

从 init JSON 提取：`phase_dir`、`phase_number`、`phase_name`、`phase_found`、`commit_docs`、`has_research`、`state_path`、`requirements_path`、`context_path`、`research_path`。

解析 researcher 模型：
```bash
RESEARCHER_MODEL=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" resolve-model gsd-phase-researcher --raw)
```

## 1. 验证 Phase

```bash
PHASE_INFO=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap get-phase "${phase_number}")
```

**如果 `found` 为 false：** 报错并退出。**如果 `found` 为 true：** 从 JSON 提取 `phase_number`、`phase_name`、`goal`。

## 2. 检查已有研究

```bash
ls .planning/phases/${PHASE}-*/RESEARCH.md 2>/dev/null
```

**如果存在：** 提供选项：1) 更新研究，2) 查看已有研究，3) 跳过。等待响应。

**如果不存在：** 继续。

## 3. 收集 Phase 上下文

使用 INIT 中的路径（不要在编排器上下文中内联文件内容）：
- `requirements_path`
- `context_path`
- `state_path`

展示摘要，包含 phase 描述和 researcher 将加载的文件。

## 4. 生成 gsd-phase-researcher Agent

研究模式：生态系统（默认）、可行性、实现、比较。

```markdown
<research_type>
Phase 研究——调查如何良好地实现特定 phase。
</research_type>

<key_insight>
问题不是"我应该使用哪个库？"

问题是："有什么是我不知道自己不知道的？"

对于此 phase，发现：
- 什么是成熟的架构模式？
- 哪些库构成了标准技术栈？
- 人们通常会遇到什么问题？
- 什么是 SOTA 而什么只是 Claude 训练数据认为的 SOTA？
- 什么不应该手动实现？
</key_insight>

<objective>
研究 Phase {phase_number}：{phase_name} 的实现方法
模式：生态系统
</objective>

<files_to_read>
- {requirements_path}（需求）
- {context_path}（来自 discuss-phase 的 phase 上下文，如果存在）
- {state_path}（先前的项目决策和阻塞）
</files_to_read>

<additional_context>
**Phase 描述：** {phase_description}
</additional_context>

<downstream_consumer>
你的 RESEARCH.md 将被 `/gsd:plan-phase` 加载，它使用以下部分：
- `## Standard Stack` → 计划使用这些库
- `## Architecture Patterns` → 任务结构遵循这些模式
- `## Don't Hand-Roll` → 任务绝不为列出的问题构建自定义解决方案
- `## Common Pitfalls` → 验证步骤检查这些
- `## Code Examples` → 任务操作引用这些模式

请给出明确建议，而非探索性建议。说"使用 X"而不是"考虑 X 或 Y"。
</downstream_consumer>

<quality_gate>
在宣布完成前，验证：
- [ ] 所有领域已调查（不仅部分）
- [ ] 否定性声明已用官方文档验证
- [ ] 关键声明有多个来源
- [ ] 诚实分配置信水平
- [ ] 部分名称与 plan-phase 期望的一致
</quality_gate>

<output>
写入：.planning/phases/${PHASE}-{slug}/${PHASE}-RESEARCH.md
</output>
```

```
Task(
  prompt=filled_prompt,
  subagent_type="gsd-phase-researcher",
  model="{researcher_model}",
  description="Research Phase {phase}"
)
```

## 5. 处理 Agent 返回

**`## RESEARCH COMPLETE`：** 展示摘要，提供选项：规划 phase、深入研究、审查全文、完成。

**`## CHECKPOINT REACHED`：** 向用户展示，获取响应，生成延续。

**`## RESEARCH INCONCLUSIVE`：** 展示已尝试的内容，提供选项：添加上下文、尝试不同模式、手动。

## 6. 生成延续 Agent

```markdown
<objective>
继续研究 Phase {phase_number}：{phase_name}
</objective>

<prior_state>
<files_to_read>
- .planning/phases/${PHASE}-{slug}/${PHASE}-RESEARCH.md（已有研究）
</files_to_read>
</prior_state>

<checkpoint_response>
**类型：** {checkpoint_type}
**响应：** {user_response}
</checkpoint_response>
```

```
Task(
  prompt=continuation_prompt,
  subagent_type="gsd-phase-researcher",
  model="{researcher_model}",
  description="Continue research Phase {phase}"
)
```

</process>

<success_criteria>
- [ ] Phase 已针对 roadmap 验证
- [ ] 已检查已有研究
- [ ] 已生成带有上下文的 gsd-phase-researcher
- [ ] 检查点已正确处理
- [ ] 用户了解后续步骤
</success_criteria>
