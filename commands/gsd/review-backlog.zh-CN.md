---
name: gsd:review-backlog
description: 审查 backlog 条目并将其提升到活动 milestone
allowed-tools:
  - Read
  - Write
  - Bash
---

<objective>
审查所有 999.x backlog 条目，可选择将其提升到活动 milestone 序列或移除过时条目。
</objective>

<process>

1. **列出 backlog 条目：**
   ```bash
   ls -d .planning/phases/999* 2>/dev/null || echo "No backlog items found"
   ```

2. **读取 ROADMAP.md** 并提取所有 999.x phase 条目：
   ```bash
   cat .planning/ROADMAP.md
   ```
   展示每个 backlog 条目及其描述、任何积累的上下文（CONTEXT.md、RESEARCH.md）和创建日期。

3. **通过 AskUserQuestion 向用户展示列表：**
   - 对每个 backlog 条目，展示：phase 编号、描述、已积累的产物
   - 每个条目的选项：**提升**（移到活动状态）、**保留**（留在 backlog 中）、**移除**（删除）

4. **对于要提升的条目：**
   - 在活动 milestone 中找到下一个顺序 phase 编号
   - 将目录从 `999.x-slug` 重命名为 `{new_num}-slug`：
     ```bash
     NEW_NUM=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" phase add "${DESCRIPTION}" --raw)
     ```
   - 将积累的产物移动到新的 phase 目录
   - 更新 ROADMAP.md：将条目从 `## Backlog` 部分移动到活动 phase 列表
   - 移除 `(BACKLOG)` 标记
   - 添加适当的 `**Depends on:**` 字段

5. **对于要移除的条目：**
   - 删除 phase 目录
   - 从 ROADMAP.md `## Backlog` 部分移除条目

6. **提交更改：**
   ```bash
   node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs: review backlog — promoted N, removed M" --files .planning/ROADMAP.md
   ```

7. **报告摘要：**
   ```
   ## 📋 Backlog 审查完成

   已提升：{提升的条目列表及新 phase 编号}
   已保留：{留在 backlog 中的条目列表}
   已移除：{删除的条目列表}
   ```

</process>
