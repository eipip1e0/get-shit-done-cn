<purpose>

标记已发布的版本（v1.0、v1.1、v2.0）为已完成。在 MILESTONES.md 中创建历史记录，执行完整的 PROJECT.md 演进审查，使用 milestone 分组重新组织 ROADMAP.md，并在 git 中标记发布。

</purpose>

<required_reading>

1. templates/milestone.md
2. templates/milestone-archive.md
3. `.planning/ROADMAP.md`
4. `.planning/REQUIREMENTS.md`
5. `.planning/PROJECT.md`

</required_reading>

<archival_behavior>

当 milestone 完成时：

1. 将完整 milestone 详情提取到 `.planning/milestones/v[X.Y]-ROADMAP.md`
2. 将需求归档到 `.planning/milestones/v[X.Y]-REQUIREMENTS.md`
3. 更新 ROADMAP.md——用单行摘要替换 milestone 详情
4. 删除 REQUIREMENTS.md（为下一个 milestone 准备新的）
5. 执行完整的 PROJECT.md 演进审查
6. 提供内联创建下一个 milestone 的选项
7. 将 UI 产物（`*-UI-SPEC.md`、`*-UI-REVIEW.md`）与其他 phase 文档一起归档
8. 清理 `.planning/ui-reviews/` 截图文件（二进制资产，从不归档）

**上下文效率：** 归档保持 ROADMAP.md 大小恒定和 REQUIREMENTS.md milestone 级范围。

**ROADMAP 归档**使用 `templates/milestone-archive.md`——包含 milestone 头部（状态、phases、日期）、完整 phase 详情、milestone 摘要（决策、问题、技术债务）。

**REQUIREMENTS 归档**包含所有标记为已完成的需求及其结果、带有最终状态的追溯表、变更需求的说明。

</archival_behavior>

<process>

<step name="verify_readiness">

**使用 `roadmap analyze` 进行全面就绪检查：**

```bash
ROADMAP=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap analyze)
```

这返回所有 phases 的计划/摘要计数和磁盘状态。用此验证：
- 哪些 phases 属于此 milestone？
- 所有 phases 是否完成（所有计划都有摘要）？检查每个的 `disk_status === 'complete'`。
- `progress_percent` 应为 100%。

**需求完成检查（展示前必需）：**

解析 REQUIREMENTS.md 追溯表：
- 统计 v1 需求总数 vs 已勾选（`[x]`）的需求
- 识别追溯表中任何非 Complete 的行

展示：

```
Milestone: [名称，如 "v1.0 MVP"]

包含：
- Phase 1: Foundation（2/2 计划完成）
- Phase 2: Authentication（2/2 计划完成）
- Phase 3: Core Features（3/3 计划完成）
- Phase 4: Polish（1/1 计划完成）

总计：{phase_count} 个 phases，{total_plans} 个计划，全部完成
需求：{N}/{M} v1 需求已勾选
```

**如果需求未完成**（N < M）：

```
⚠ 未勾选的需求：

- [ ] {REQ-ID}: {描述}（Phase {X}）
- [ ] {REQ-ID}: {描述}（Phase {Y}）
```

必须提供 3 个选项：
1. **仍然继续** — 标记 milestone 为完成，接受已知差距
2. **先运行审计** — `/gsd:audit-milestone` 评估差距严重性
3. **中止** — 返回开发

如果用户选择"仍然继续"：在 MILESTONES.md 的 `### Known Gaps` 下记录未完成的需求及其 REQ-IDs 和描述。

</step>

<step name="gather_stats">

计算 milestone 统计数据：

```bash
git log --oneline --grep="feat(" | head -20
git diff --stat FIRST_COMMIT..LAST_COMMIT | tail -1
find . -name "*.swift" -o -name "*.ts" -o -name "*.py" | xargs wc -l 2>/dev/null || true
git log --format="%ai" FIRST_COMMIT | tail -1
git log --format="%ai" LAST_COMMIT | head -1
```

展示：

```
Milestone 统计：
- Phases: [X-Y]
- 计划: [Z] 个总计
- 任务: [N] 个总计（来自 phase 摘要）
- 修改文件: [M]
- 代码行数: [LOC] [语言]
- 时间线: [Days] 天（[Start] → [End]）
- Git 范围: feat(XX-XX) → feat(YY-YY)
```

</step>

<step name="extract_accomplishments">

使用 summary-extract 从 SUMMARY.md 文件提取单行描述：

```bash
# 对 milestone 中的每个 phase，提取单行描述
for summary in .planning/phases/*-*/*-SUMMARY.md; do
  [ -e "$summary" ] || continue
  node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" summary-extract "$summary" --fields one_liner --pick one_liner
done
```

提取 4-6 个关键成就。展示：

```
此 milestone 的关键成就：
1. [来自 phase 1 的成就]
2. [来自 phase 2 的成就]
3. [来自 phase 3 的成就]
4. [来自 phase 4 的成就]
5. [来自 phase 5 的成就]
```

</step>

<step name="evolve_project_full_review">

在 milestone 完成时进行完整的 PROJECT.md 演进审查。

读取所有 phase 摘要：

```bash
cat .planning/phases/*-*/*-SUMMARY.md
```

**完整审查清单：**

1. **"What This Is" 准确性：**
   - 比较当前描述与实际构建的内容
   - 如果产品有实质性变化则更新

2. **核心价值检查：**
   - 仍是正确的优先级吗？发布是否揭示了不同的核心价值？
   - 如果那个"一件事"已变化则更新

3. **需求审计：**

   **已验证部分：**
   - 本 milestone 发布的所有 Active 需求 → 移至 Validated
   - 格式：`- ✓ [需求] — v[X.Y]`

   **Active 部分：**
   - 移除已移至 Validated 的需求
   - 为下一个 milestone 添加新需求
   - 保留未处理的需求

   **Out of Scope 审计：**
   - 审查每个项目——推理仍然有效吗？
   - 移除不相关的项目
   - 添加在 milestone 期间失效的需求

4. **上下文更新：**
   - 当前代码库状态（LOC、技术栈）
   - 用户反馈主题（如有）
   - 已知问题或技术债务

5. **关键决策审计：**
   - 从 milestone phase 摘要中提取所有决策
   - 添加到 Key Decisions 表并附结果
   - 标记 ✓ Good、⚠️ Revisit 或 — Pending

6. **约束检查：**
   - 开发期间是否有约束变更？按需更新

内联更新 PROJECT.md。更新 "Last updated" 页脚：

```markdown
---
*最后更新：[date]，v[X.Y] milestone 之后*
```

</step>

<step name="archive_milestone">

**委托归档给 gsd-tools：**

```bash
ARCHIVE=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" milestone complete "v[X.Y]" --name "[Milestone 名称]")
```

CLI 处理：
- 创建 `.planning/milestones/` 目录
- 归档 ROADMAP.md 到 `milestones/v[X.Y]-ROADMAP.md`
- 归档 REQUIREMENTS.md 到 `milestones/v[X.Y]-REQUIREMENTS.md`（含归档头）
- 如果存在则移动审计文件到 milestones
- 创建/追加 MILESTONES.md 条目（附 SUMMARY.md 中的成就）
- 更新 STATE.md（状态、最后活动）

从结果提取：`version`、`date`、`phases`、`plans`、`tasks`、`accomplishments`、`archived`。

**Phase 归档（可选）：** 归档完成后询问用户：

AskUserQuestion(header="归档 Phases", question="将 phase 目录归档到 milestones/？", options: "是——移至 milestones/v[X.Y]-phases/" | "跳过——保留在原位")

如果"是"：移动 phase 目录到 milestone 归档。

</step>

<step name="reorganize_roadmap_and_delete_originals">

归档后，使用 milestone 分组重新组织 ROADMAP.md，然后删除原始文件。

**然后删除原始文件：**

```bash
rm .planning/ROADMAP.md
rm .planning/REQUIREMENTS.md
```

</step>

<step name="write_retrospective">

**追加到活的回顾文档：**

检查现有回顾：
```bash
ls .planning/RETROSPECTIVE.md 2>/dev/null || true
```

**如果存在：** 读取文件，在 "## Cross-Milestone Trends" 部分之前追加新的 milestone 部分。

**如果不存在：** 从模板 `~/.claude/get-shit-done/templates/retrospective.md` 创建。

**提交：**
```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs: 更新 v${VERSION} 的回顾" --files .planning/RETROSPECTIVE.md
```

</step>

<step name="git_tag">

创建 git 标签：

```bash
git tag -a v[X.Y] -m "v[X.Y] [名称]

交付：[一句话]

关键成就：
- [项 1]
- [项 2]
- [项 3]

详见 .planning/MILESTONES.md。"
```

询问："推送标签到远程？(y/n)"

</step>

<step name="git_commit_milestone">

提交 milestone 完成。

```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "chore: 完成 v[X.Y] milestone" --files .planning/milestones/v[X.Y]-ROADMAP.md .planning/milestones/v[X.Y]-REQUIREMENTS.md .planning/MILESTONES.md .planning/PROJECT.md .planning/STATE.md
```

</step>

<step name="offer_next">

```
✅ Milestone v[X.Y] [名称] 已完成

已发布：
- [N] 个 phases（[M] 个计划，[P] 个任务）
- [一句话描述发布了什么]

已归档：
- milestones/v[X.Y]-ROADMAP.md
- milestones/v[X.Y]-REQUIREMENTS.md

摘要：.planning/MILESTONES.md
标签：v[X.Y]

---

## ▶ 下一步

**开始下一个 Milestone** — 提问 → 研究 → 需求 → roadmap

`/gsd:new-milestone`

<sub>先 `/clear` → 刷新上下文窗口</sub>

---
```

</step>

</process>

<milestone_naming>

**版本约定：**
- **v1.0** — 初始 MVP
- **v1.1、v1.2** — 小更新、新功能、修复
- **v2.0、v3.0** — 重大重写、破坏性变更、新方向

**名称：** 简短 1-2 个词（v1.0 MVP、v1.1 Security、v1.2 Performance、v2.0 Redesign）。

</milestone_naming>

<success_criteria>

Milestone 完成在以下情况成功：

- [ ] 已创建包含统计数据和成就的 MILESTONES.md 条目
- [ ] 已完成 PROJECT.md 完整演进审查
- [ ] 所有已发布的需求已在 PROJECT.md 中移至 Validated
- [ ] Key Decisions 已更新结果
- [ ] ROADMAP.md 已使用 milestone 分组重新组织
- [ ] 已创建 roadmap 归档（milestones/v[X.Y]-ROADMAP.md）
- [ ] 已创建需求归档（milestones/v[X.Y]-REQUIREMENTS.md）
- [ ] 已删除 REQUIREMENTS.md（为下一个 milestone 准备新的）
- [ ] STATE.md 已更新新的项目引用
- [ ] 已创建 git 标签（v[X.Y]）
- [ ] 已提交 milestone（包含归档文件和删除）
- [ ] 已对照 REQUIREMENTS.md 追溯表检查需求完成情况
- [ ] 未完成的需求已展示继续/审计/中止选项
- [ ] 如果用户带着未完成需求继续，已知差距已记录在 MILESTONES.md 中
- [ ] RETROSPECTIVE.md 已更新 milestone 部分
- [ ] 跨 milestone 趋势已更新
- [ ] 用户知道下一步（/gsd:new-milestone）

</success_criteria>
