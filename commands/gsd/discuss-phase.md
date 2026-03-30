---
name: gsd:discuss-phase
description: 在规划前通过自适应提问收集 phase 上下文。使用 --auto 跳过交互式问题（Claude 选择推荐默认值）。
argument-hint: "<phase> [--auto] [--batch] [--analyze] [--text]"
allowed-tools:
  - Read
  - Write
  - Bash
  - Glob
  - Grep
  - AskUserQuestion
  - Task
  - mcp__context7__resolve-library-id
  - mcp__context7__query-docs
---

<objective>
提取下游 agent（researcher 和 planner）需要的实现决策——它们将使用 CONTEXT.md 来了解需要调查什么以及哪些选择已锁定。

**工作方式：**
1. 加载先前上下文（PROJECT.md、REQUIREMENTS.md、STATE.md、之前的 CONTEXT.md 文件）
2. 探查代码库以寻找可复用的资产和模式
3. 分析 phase — 跳过已在先前 phase 中决定的灰色地带
4. 展示剩余的灰色地带——用户选择要讨论的内容
5. 对每个选中的区域进行深入探讨直至满意
6. 创建 CONTEXT.md，包含指导研究和规划的决策

**输出：** `{phase_num}-CONTEXT.md` — 决策足够清晰，下游 agent 可以直接执行而无需再次询问用户。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/discuss-phase.md
@~/.claude/get-shit-done/workflows/discuss-phase-assumptions.md
@~/.claude/get-shit-done/templates/context.md
</execution_context>

<context>
Phase 编号：$ARGUMENTS（必填）

上下文文件在 workflow 内使用 `init phase-op` 和 roadmap/state 工具调用解析。
</context>

<process>
**模式路由：**
```bash
DISCUSS_MODE=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" config-get workflow.discuss_mode 2>/dev/null || echo "discuss")
```

如果 `DISCUSS_MODE` 为 `"assumptions"`：读取并执行 @~/.claude/get-shit-done/workflows/discuss-phase-assumptions.md，端到端。

如果 `DISCUSS_MODE` 为 `"discuss"`（或未设置，或任何其他值）：读取并执行 @~/.claude/get-shit-done/workflows/discuss-phase.md，端到端。

**强制要求：** 上面列出的 execution_context 文件即为指令。在采取任何操作之前读取 workflow 文件。此命令文件中的 objective 和 success_criteria 部分是摘要——workflow 文件包含完整的逐步流程及所有必需的行为、配置检查和交互模式。不要从摘要中即兴发挥。
</process>

<success_criteria>
- 已加载并应用先前上下文（不重复询问已决定的问题）
- 通过智能分析识别灰色地带
- 用户选择要讨论的区域
- 每个选中的区域探讨至满意
- 范围蔓延被重定向到延迟想法
- CONTEXT.md 捕获的是决策，而非模糊的愿景
- 用户了解后续步骤
</success_criteria>
