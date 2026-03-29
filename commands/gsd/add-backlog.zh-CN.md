---
name: gsd:add-backlog
description: 将一个想法添加到 backlog 停车场（999.x 编号）
argument-hint: <描述>
allowed-tools:
  - Read
  - Write
  - Bash
---

<objective>
使用 999.x 编号将一个 backlog 条目添加到 roadmap。Backlog 条目是
尚未准备好进行活动规划的未排序想法——它们位于
正常 phase 序列之外，并随时间积累上下文。
</objective>

<process>

1. **读取 ROADMAP.md** 查找已有的 backlog 条目：
   ```bash
   cat .planning/ROADMAP.md
   ```

2. **查找下一个 backlog 编号：**
   ```bash
   NEXT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" phase next-decimal 999 --raw)
   ```
   如果不存在 999.x phase，则从 999.1 开始。

3. **创建 phase 目录：**
   ```bash
   SLUG=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" generate-slug "$ARGUMENTS")
   mkdir -p ".planning/phases/${NEXT}-${SLUG}"
   touch ".planning/phases/${NEXT}-${SLUG}/.gitkeep"
   ```

4. **添加到 ROADMAP.md** 的 `## Backlog` 部分下。如果该部分不存在，则在末尾创建：

   ```markdown
   ## Backlog

   ### Phase {NEXT}: {描述} (BACKLOG)

   **目标：** [待后续规划确定]
   **需求：** 待定
   **计划：** 0 个计划

   Plans:
   - [ ] 待定（准备就绪时使用 /gsd:review-backlog 提升）
   ```

5. **提交：**
   ```bash
   node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs: add backlog item ${NEXT} — ${ARGUMENTS}" --files .planning/ROADMAP.md ".planning/phases/${NEXT}-${SLUG}/.gitkeep"
   ```

6. **报告：**
   ```
   ## 📋 Backlog 条目已添加

   Phase {NEXT}: {描述}
   目录: .planning/phases/{NEXT}-{slug}/

   此条目位于 backlog 停车场。
   使用 /gsd:discuss-phase {NEXT} 进一步探索。
   使用 /gsd:review-backlog 将条目提升到活动 milestone。
   ```

</process>

<notes>
- 999.x 编号将 backlog 条目排除在活动 phase 序列之外
- phase 目录立即创建，因此 /gsd:discuss-phase 和 /gsd:plan-phase 可以对它们进行操作
- 无 `Depends on:` 字段——backlog 条目本质上是未排序的
- 稀疏编号是允许的（999.1, 999.3）——始终使用 next-decimal
</notes>
