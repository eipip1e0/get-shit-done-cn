---
name: gsd:pause-work
description: 在 phase 中途暂停工作时创建上下文交接
allowed-tools:
  - Read
  - Write
  - Bash
---

<objective>
创建 `.continue-here.md` 交接文件，以跨会话保存完整的工作状态。

路由到 pause-work workflow，该 workflow 处理以下内容：
- 从最近文件检测当前 phase
- 完整状态收集（位置、已完成工作、剩余工作、决策、阻塞）
- 创建包含所有上下文部分的交接文件
- 以 WIP 提交 git
- 恢复说明
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/pause-work.md
</execution_context>

<context>
State 和 phase 进度在 workflow 内通过定向读取收集。
</context>

<process>
**按照 pause-work workflow 执行**，来自 `@~/.claude/get-shit-done/workflows/pause-work.md`。

该 workflow 处理所有逻辑，包括：
1. Phase 目录检测
2. 带用户澄清的状态收集
3. 带时间戳的交接文件写入
4. Git 提交
5. 带恢复说明的确认
</process>
