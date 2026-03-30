---
type: prompt
name: gsd:complete-milestone
description: 归档已完成的 milestone 并为下一个版本做准备
argument-hint: <版本>
allowed-tools:
  - Read
  - Write
  - Bash
---

<objective>
标记 milestone {{version}} 为完成状态，归档到 milestones/ 目录，并更新 ROADMAP.md 和 REQUIREMENTS.md。

目的：创建已发布版本的历史记录，归档 milestone 产物（roadmap + requirements），并为下一个 milestone 做准备。
输出：Milestone 已归档（roadmap + requirements），PROJECT.md 已演进，git 已打标签。
</objective>

<execution_context>
**立即加载以下文件（在继续之前）：**

- @~/.claude/get-shit-done/workflows/complete-milestone.md（主 workflow）
- @~/.claude/get-shit-done/templates/milestone-archive.md（归档模板）
  </execution_context>

<context>
**项目文件：**
- `.planning/ROADMAP.md`
- `.planning/REQUIREMENTS.md`
- `.planning/STATE.md`
- `.planning/PROJECT.md`

**用户输入：**

- 版本：{{version}}（例如 "1.0"、"1.1"、"2.0"）
  </context>

<process>

**按照 complete-milestone.md workflow 执行：**

0. **检查审计：**

   - 查找 `.planning/v{{version}}-MILESTONE-AUDIT.md`
   - 如果缺失或过时：建议先运行 `/gsd:audit-milestone`
   - 如果审计状态为 `gaps_found`：建议先运行 `/gsd:plan-milestone-gaps`
   - 如果审计状态为 `passed`：继续步骤 1

   ```markdown
   ## 预检检查

   {如果不存在 v{{version}}-MILESTONE-AUDIT.md：}
   ⚠ 未找到 milestone 审计。请先运行 `/gsd:audit-milestone` 来验证
   需求覆盖度、跨 phase 集成和 E2E 流程。

   {如果审计存在差距：}
   ⚠ Milestone 审计发现差距。运行 `/gsd:plan-milestone-gaps` 来创建
   关闭差距的 phase，或者继续执行以接受为技术债务。

   {如果审计通过：}
   ✓ Milestone 审计通过。继续完成操作。
   ```

1. **验证就绪性：**

   - 检查 milestone 中所有 phase 是否有已完成的计划（SUMMARY.md 存在）
   - 展示 milestone 范围和统计信息
   - 等待确认

2. **收集统计信息：**

   - 统计 phase、计划、任务数量
   - 计算 git 范围、文件变更、代码行数
   - 从 git log 提取时间线
   - 展示摘要，确认

3. **提取成就：**

   - 读取 milestone 范围内所有 phase 的 SUMMARY.md 文件
   - 提取 4-6 个关键成就
   - 提交审批

4. **归档 milestone：**

   - 创建 `.planning/milestones/v{{version}}-ROADMAP.md`
   - 从 ROADMAP.md 提取完整的 phase 详情
   - 填充 milestone-archive.md 模板
   - 将 ROADMAP.md 更新为带链接的单行摘要

5. **归档需求：**

   - 创建 `.planning/milestones/v{{version}}-REQUIREMENTS.md`
   - 将所有 v1 需求标记为完成（勾选复选框）
   - 记录需求结果（已验证、已调整、已放弃）
   - 删除 `.planning/REQUIREMENTS.md`（为下一个 milestone 创建新的）

6. **更新 PROJECT.md：**

   - 添加"当前状态"部分，包含已发布的版本
   - 添加"下一个 Milestone 目标"部分
   - 将之前的内容归档到 `<details>` 中（如果是 v1.1+）

7. **提交和打标签：**

   - 暂存：MILESTONES.md、PROJECT.md、ROADMAP.md、STATE.md、归档文件
   - 提交：`chore: archive v{{version}} milestone`
   - 标签：`git tag -a v{{version}} -m "[milestone 摘要]"`
   - 询问是否推送标签

8. **提供后续步骤：**
   - `/gsd:new-milestone` — 开始下一个 milestone（提问 → 研究 → 需求 → roadmap）

</process>

<success_criteria>

- Milestone 已归档到 `.planning/milestones/v{{version}}-ROADMAP.md`
- 需求已归档到 `.planning/milestones/v{{version}}-REQUIREMENTS.md`
- `.planning/REQUIREMENTS.md` 已删除（为下一个 milestone 准备新的）
- ROADMAP.md 已压缩为单行条目
- PROJECT.md 已更新当前状态
- Git 标签 v{{version}} 已创建
- 提交成功
- 用户了解后续步骤（包括需要新需求的事项）
  </success_criteria>

<critical_rules>

- **先加载 workflow：** 执行前先读取 complete-milestone.md
- **验证完成度：** 所有 phase 必须有 SUMMARY.md 文件
- **用户确认：** 在验证关卡处等待批准
- **删除前归档：** 始终在更新/删除原文件之前创建归档文件
- **单行摘要：** ROADMAP.md 中压缩的 milestone 应为带链接的单行
- **上下文效率：** 归档使 ROADMAP.md 和 REQUIREMENTS.md 每个 milestone 保持恒定大小
- **新需求：** 下一个 milestone 通过 `/gsd:new-milestone` 开始，包含需求定义
  </critical_rules>
