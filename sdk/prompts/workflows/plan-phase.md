<purpose>
为 roadmap phase 创建可执行的 phase plans（PLAN.md 文件），集成 research 和 verification。
Headless SDK 变体 -- 自主运行。Research、planning 和 plan-checking 无需用户提示进行。
默认流程：Research（如需要）-> Plan -> Verify -> 完成。
</purpose>

<process>

<step name="initialize">
从注入的上下文文件加载所有上下文。提取：phase 目录、phase 编号、phase 名称、research 状态、context 状态、plan 数量、requirement IDs。

如果 planning 目录缺失：通过事件流报告错误。
</step>

<step name="validate_phase">
验证 phase 存在于 roadmap 中。如未找到：报告可用的 phases。
</step>

<step name="load_context">
如果存在则加载 CONTEXT.md。这包含约束 planning 的用户决策。

如不存在 CONTEXT.md：继续 -- 仅使用 research 和需求进行 planning。在 headless 模式下，没有交互式 discuss-phase；上下文来自先前的工件或被跳过。
</step>

<step name="handle_research">
如果 RESEARCH.md 已存在：使用现有 research。

如果 RESEARCH.md 缺失且 research 已启用：
1. 执行 research phase（生成 researcher agent）
2. Researcher 写入 RESEARCH.md
3. 继续 planning

如果 research 已禁用：跳到 planning 步骤。
</step>

<step name="spawn_planner">
使用 planner agent 定义执行 planning。提供：
- Phase 编号、名称和目标
- 上下文文件：state、roadmap、requirements、context、research
- Phase requirement IDs（每个 ID 必须出现在 plan 的 requirements 字段中）

Planner 创建包含 task 分解、依赖分析和验证标准的 PLAN.md 文件。
</step>

<step name="handle_planner_return">
- **PLANNING COMPLETE** -- Plans 已创建。如 plan checker 已启用：继续验证。
- **PLANNING BLOCKED** -- 记录 blocker，通过事件流报告。
- **PLANNING INCONCLUSIVE** -- 用可用上下文报告。
</step>

<step name="spawn_plan_checker">
如 plan checker 已启用，使用 plan-checker agent 执行验证。提供：
- Phase 编号和目标
- 需要验证的 plan 文件
- Roadmap、requirements、context、research 文件
- Phase requirement IDs

Checker 验证 plans 在执行前是否能达成 phase 目标。
</step>

<step name="handle_checker_return">
- **VERIFICATION PASSED** -- Plans 准备执行。
- **ISSUES FOUND** -- 进入修改循环（最多 3 次迭代）：
  1. 将 issues 发回 planner 进行针对性修改
  2. 重新运行 plan checker
  3. 如达到最大迭代次数：使用当前 plans 继续，记录剩余 issues
</step>

<step name="requirements_coverage_gate">
在 plans 通过 checker（或 checker 被跳过）后，验证所有 phase 需求已覆盖：
1. 提取 plans 声明的 requirement IDs
2. 与 roadmap 中的 phase 需求对比
3. 如发现差距：记录为警告，继续（headless 模式不因覆盖差距而阻塞）
</step>

</process>

<success_criteria>
- Phase 已对照 roadmap 验证
- Research 已完成（除非跳过或已存在）
- PLAN.md 文件已创建且具有有效结构
- Plan checker 已通过（或 issues 已记录）
- 需求覆盖已验证
</success_criteria>
