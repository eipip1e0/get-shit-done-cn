<purpose>
检测当前项目状态并自动前进到下一个逻辑 GSD workflow 步骤。
读取项目状态以确定：discuss → plan → execute → verify → complete 进程。
</purpose>

<required_reading>
Read all files referenced by the invoking prompt's execution_context before starting.
</required_reading>

<process>

<step name="detect_state">
读取项目状态以确定当前位置：

```bash
# Get state snapshot
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" state json 2>/dev/null || echo "{}"
```

也读取：
- `.planning/STATE.md` — current phase, progress, plan counts
- `.planning/ROADMAP.md` — milestone structure and phase list

提取：
- `current_phase` — which phase is active
- `plan_of` / `plans_total` — plan execution progress
- `progress` — overall percentage
- `status` — active, paused, etc.

如果 `.planning/` 目录不存在：
```
No GSD project detected. Run `/gsd:new-project` to get started.
```
Exit.
</step>

<step name="determine_next_action">
根据状态应用路由规则：

**路由 1：尚无 phases → discuss**
If ROADMAP has phases but no phase directories exist on disk:
→ Next action: `/gsd:discuss-phase <first-phase>`

**路由 2：Phase 存在但无 CONTEXT.md 或 RESEARCH.md → discuss**
If the current phase directory exists but has neither CONTEXT.md nor RESEARCH.md:
→ Next action: `/gsd:discuss-phase <current-phase>`

**路由 3：Phase 有上下文但无计划 → plan**
If the current phase has CONTEXT.md (or RESEARCH.md) but no PLAN.md files:
→ Next action: `/gsd:plan-phase <current-phase>`

**路由 4：Phase 有计划但摘要不完整 → execute**
If plans exist but not all have matching summaries:
→ Next action: `/gsd:execute-phase <current-phase>`

**路由 5：所有计划有摘要 → verify and complete**
If all plans in the current phase have summaries:
→ Next action: `/gsd:verify-work` then `/gsd:complete-phase`

**路由 6：Phase 完成，下一个 phase 存在 → advance**
If the current phase is complete and the next phase exists in ROADMAP:
→ Next action: `/gsd:discuss-phase <next-phase>`

**路由 7：所有 phases 完成 → complete milestone**
If all phases are complete:
→ Next action: `/gsd:complete-milestone`

**路由 8：已暂停 → resume**
If STATE.md shows paused_at:
→ Next action: `/gsd:resume-work`
</step>

<step name="show_and_execute">
展示判断结果：

```
## GSD Next

**Current:** Phase [N] — [name] | [progress]%
**Status:** [status description]

▶ **Next step:** `/gsd:[command] [args]`
  [One-line explanation of why this is the next step]
```

然后通过 SlashCommand 立即调用判断的命令。
不要请求确认——`/gsd:next` 的全部意义在于零摩擦推进。
</step>

</process>

<success_criteria>
- [ ] Project state correctly detected
- [ ] Next action correctly determined from routing rules
- [ ] Command invoked immediately without user confirmation
- [ ] Clear status shown before invoking
</success_criteria>
