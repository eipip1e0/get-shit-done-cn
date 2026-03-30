---
name: gsd:map-codebase
description: 使用并行 mapper agent 分析代码库以生成 .planning/codebase/ 文档
argument-hint: "[可选：要映射的特定区域，如 'api' 或 'auth']"
allowed-tools:
  - Read
  - Bash
  - Glob
  - Grep
  - Write
  - Task
---

<objective>
使用并行 gsd-codebase-mapper agent 分析现有代码库，生成结构化的代码库文档。

每个 mapper agent 探索一个重点领域并**直接写入文档**到 `.planning/codebase/`。编排器仅接收确认，保持最小的上下文使用。

输出：.planning/codebase/ 文件夹，包含 7 个关于代码库状态的结构化文档。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/map-codebase.md
</execution_context>

<context>
重点领域：$ARGUMENTS（可选——如果提供，告诉 agent 专注于特定子系统）

**如果存在则加载项目状态：**
检查 .planning/STATE.md——如果项目已初始化则加载上下文

**此命令可以在以下时机运行：**
- 在 /gsd:new-project 之前（遗留代码库）——先创建代码库映射
- 在 /gsd:new-project 之后（绿地代码库）——随着代码演进更新代码库映射
- 随时刷新代码库理解
</context>

<when_to_use>
**使用 map-codebase 的场景：**
- 初始化前的遗留项目（先理解现有代码）
- 重大变更后刷新代码库映射
- 接手不熟悉的代码库
- 重大重构前（了解当前状态）
- 当 STATE.md 引用过时的代码库信息时

**跳过 map-codebase 的场景：**
- 尚无代码的绿地项目（无内容可映射）
- 简单代码库（少于 5 个文件）
</when_to_use>

<process>
1. 检查 .planning/codebase/ 是否已存在（提供刷新或跳过的选项）
2. 创建 .planning/codebase/ 目录结构
3. 生成 4 个并行 gsd-codebase-mapper agent：
   - Agent 1: 技术重点 → 写入 STACK.md、INTEGRATIONS.md
   - Agent 2: 架构重点 → 写入 ARCHITECTURE.md、STRUCTURE.md
   - Agent 3: 质量重点 → 写入 CONVENTIONS.md、TESTING.md
   - Agent 4: 关注点重点 → 写入 CONCERNS.md
4. 等待 agent 完成，收集确认（不是文档内容）
5. 验证所有 7 个文档都存在并有行数
6. 提交代码库映射
7. 提供后续步骤（通常是：/gsd:new-project 或 /gsd:plan-phase）
</process>

<success_criteria>
- [ ] .planning/codebase/ 目录已创建
- [ ] 所有 7 个代码库文档由 mapper agent 写入
- [ ] 文档遵循模板结构
- [ ] 并行 agent 无错误完成
- [ ] 用户了解后续步骤
</success_criteria>
