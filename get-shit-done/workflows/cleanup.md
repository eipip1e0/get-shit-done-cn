<purpose>

归档已完成 milestones 中累积的 phase 目录到 `.planning/milestones/v{X.Y}-phases/`。识别哪些 phases 属于每个已完成的 milestone，展示 dry-run 摘要，并在确认后移动目录。

</purpose>

<required_reading>

1. `.planning/MILESTONES.md`
2. `.planning/milestones/` 目录列表
3. `.planning/phases/` 目录列表

</required_reading>

<process>

<step name="identify_completed_milestones">

读取 `.planning/MILESTONES.md` 以识别已完成的 milestones 及其版本。

```bash
cat .planning/MILESTONES.md
```

提取每个 milestone 版本（如 v1.0、v1.1、v2.0）。

检查哪些 milestone 归档目录已存在：

```bash
ls -d .planning/milestones/v*-phases 2>/dev/null || true
```

过滤到尚未有 `-phases` 归档目录的 milestones。

如果所有 milestones 已有 phase 归档：

```
所有已完成的 milestones 已有 phase 目录归档。无需清理。
```

在此停止。

</step>

<step name="determine_phase_membership">

对每个没有 `-phases` 归档的已完成 milestone，读取已归档的 ROADMAP 快照以确定哪些 phases 属于它：

```bash
cat .planning/milestones/v{X.Y}-ROADMAP.md
```

从归档的 roadmap 中提取 phase 编号和名称（如 Phase 1: Foundation、Phase 2: Auth）。

检查哪些 phase 目录仍存在于 `.planning/phases/` 中：

```bash
ls -d .planning/phases/*/ 2>/dev/null || true
```

将 phase 目录匹配到 milestone 成员资格。仅包含仍存在于 `.planning/phases/` 中的目录。

</step>

<step name="show_dry_run">

对每个 milestone 展示 dry-run 摘要：

```
## 清理摘要

### v{X.Y} — {Milestone 名称}
将归档以下 phase 目录：
- 01-foundation/
- 02-auth/
- 03-core-features/

目标位置：.planning/milestones/v{X.Y}-phases/

### v{X.Z} — {Milestone 名称}
将归档以下 phase 目录：
- 04-security/
- 05-hardening/

目标位置：.planning/milestones/v{X.Z}-phases/
```

如果没有剩余的 phase 目录需要归档（全部已移动或删除）：

```
未找到需要归档的 phase 目录。Phases 可能已被移除或先前已归档。
```

在此停止。

AskUserQuestion："继续归档？" 选项："是——归档列出的 phases" | "取消"

如果"取消"：停止。

</step>

<step name="archive_phases">

对每个 milestone，移动 phase 目录：

```bash
mkdir -p .planning/milestones/v{X.Y}-phases
```

对属于此 milestone 的每个 phase 目录：

```bash
mv .planning/phases/{dir} .planning/milestones/v{X.Y}-phases/
```

对清理集中的所有 milestones 重复。

</step>

<step name="commit">

提交变更：

```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "chore: 归档已完成 milestones 的 phase 目录" --files .planning/milestones/ .planning/phases/
```

</step>

<step name="report">

```
已归档：
{对每个 milestone}
- v{X.Y}：{N} 个 phase 目录 → .planning/milestones/v{X.Y}-phases/

.planning/phases/ 已清理。
```

</step>

</process>

<success_criteria>

- [ ] 已识别所有没有现有 phase 归档的已完成 milestones
- [ ] 从归档的 ROADMAP 快照确定了 phase 成员资格
- [ ] 已展示 dry-run 摘要并获得用户确认
- [ ] Phase 目录已移至 `.planning/milestones/v{X.Y}-phases/`
- [ ] 变更已提交

</success_criteria>
