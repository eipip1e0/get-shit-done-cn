---
name: gsd:add-phase
description: 将 phase 添加到当前 milestone 的末尾
argument-hint: <描述>
allowed-tools:
  - Read
  - Write
  - Bash
---

<objective>
在 roadmap 中向当前 milestone 末尾添加一个新的整数 phase。

路由到 add-phase workflow，该 workflow 处理以下内容：
- Phase 编号计算（下一个顺序整数）
- 目录创建与 slug 生成
- Roadmap 结构更新
- STATE.md roadmap 演进跟踪
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/add-phase.md
</execution_context>

<context>
参数：$ARGUMENTS（phase 描述）

Roadmap 和 state 在 workflow 内通过 `init phase-op` 和定向工具调用解析。
</context>

<process>
**按照 add-phase workflow 执行**，来自 `@~/.claude/get-shit-done/workflows/add-phase.md`。

该 workflow 处理所有逻辑，包括：
1. 参数解析和验证
2. Roadmap 存在性检查
3. 当前 milestone 识别
4. 下一个 phase 编号计算（忽略小数）
5. 从描述生成 slug
6. Phase 目录创建
7. Roadmap 条目插入
8. STATE.md 更新
</process>
