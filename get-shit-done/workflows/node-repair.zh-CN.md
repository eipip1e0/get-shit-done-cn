<purpose>
Autonomous repair operator for failed task verification. Invoked by execute-plan when a task fails its done-criteria. Proposes and attempts structured fixes before escalating to the user.
</purpose>

<inputs>
- FAILED_TASK: Task number, name, and done-criteria from the plan
- ERROR: What verification produced — actual result vs expected
- PLAN_CONTEXT: Adjacent tasks and phase goal (for constraint awareness)
- REPAIR_BUDGET: Max repair attempts remaining (default: 2)
</inputs>

<repair_directive>
分析失败并选择一个修复策略：

**重试** — 方法正确但执行失败。用具体调整重试。
- 适用：命令错误、缺失依赖、错误路径、环境问题、瞬时失败
- 输出：`RETRY：[重试前要做的具体调整]`

**分解** — 任务太粗。将其分解为更小的可验证子步骤。
- 适用：完成标准覆盖多个关注点，实现差距是结构性的
- 输出：`DECOMPOSE：[子任务 1] | [子任务 2] | ...`（最多 3 个子任务）
- Sub-tasks must each have a single verifiable outcome

**修剪** — 任务在当前约束下不可行。跳过并附理由。
- 适用：前置条件缺失且此处无法修复、超出范围、与先前决策矛盾
- 输出：`PRUNE：[一句话理由]`

**升级** — 修复预算耗尽，或这是架构决策（Rule 4）。
- 适用：RETRY 用不同方法失败多次，或修复需要结构变更
- 输出：`ESCALATE：[已尝试] | [需要的决策]`
</repair_directive>

<process>

<step name="diagnose">
Read the error and done-criteria carefully. 问：
1. 这是瞬时/环境问题吗？ → RETRY
2. 任务是否可验证地太宽泛？ → DECOMPOSE
3. 前置条件是否确实缺失且在范围内无法修复？ → PRUNE
4. 此任务是否已尝试过 RETRY？ Check REPAIR_BUDGET. If 0 → ESCALATE
</step>

<step name="execute_retry">
如果重试：
1. 应用指令中规定的具体调整
2. 重新运行任务实现
3. 重新运行验证
4. 如果通过 → 正常继续, log `[Node Repair - RETRY] Task [X]: [adjustment made]`
5. 如果再次失败 → 减少 REPAIR_BUDGET, re-invoke node-repair with updated context
</step>

<step name="execute_decompose">
如果分解：
1. 用子任务内联替换失败任务 (do not modify PLAN.md on disk)
2. 顺序执行子任务，每个有自己的验证
3. 如果所有子任务通过 → 视原任务为成功, log `[Node Repair - DECOMPOSE] Task [X] → [N] sub-tasks`
4. If a sub-task fails → re-invoke node-repair for that sub-task (REPAIR_BUDGET applies per sub-task)
</step>

<step name="execute_prune">
如果修剪：
1. 将任务标记为跳过并附理由
2. Log to SUMMARY "Issues Encountered": `[Node Repair - PRUNE] Task [X]: [justification]`
3. 继续下一个任务
</step>

<step name="execute_escalate">
如果升级：
1. 通过 verification_failure_gate 呈现给用户 with full repair history
2. 展示：已尝试的内容 (each RETRY/DECOMPOSE attempt), what the blocker is, options available
3. 等待用户指示后继续
</step>

</process>

<logging>
All repair actions must appear in SUMMARY.md under "## Deviations from Plan":

| Type | Format |
|------|--------|
| RETRY success | `[Node Repair - RETRY] Task X: [adjustment] — resolved` |
| RETRY fail → ESCALATE | `[Node Repair - RETRY] Task X: [N] attempts exhausted — escalated to user` |
| DECOMPOSE | `[Node Repair - DECOMPOSE] Task X split into [N] sub-tasks — all passed` |
| PRUNE | `[Node Repair - PRUNE] Task X skipped: [justification]` |
</logging>

<constraints>
- REPAIR_BUDGET defaults to 2 per task. Configurable via config.json `workflow.node_repair_budget`.
- Never modify PLAN.md on disk — decomposed sub-tasks are in-memory only.
- DECOMPOSE sub-tasks must be more specific than the original, not synonymous rewrites.
- If config.json `workflow.node_repair` is `false`, skip directly to verification_failure_gate (user retains original behavior).
</constraints>
