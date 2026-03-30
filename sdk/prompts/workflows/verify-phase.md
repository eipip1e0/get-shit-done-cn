<purpose>
通过基于目标的逆向分析验证 phase 目标达成。检查代码库是否交付了 phase 承诺的内容，而不仅仅是 tasks 完成。
Headless SDK 变体 -- 自主运行，无需交互式提示。
</purpose>

<core_principle>
**Task 完成不等于目标达成。**

一个 task "创建聊天组件"可以在组件是占位符时标记为完成。Task 做完了 -- 但目标"可用的聊天界面"未达成。

基于目标的逆向验证：
1. 目标达成时，什么必须为 TRUE？
2. 这些 truths 成立时，什么必须 EXIST？
3. 这些产出物运作时，什么必须 WIRED？

然后在实际代码库中验证每个级别。
</core_principle>

<process>

<step name="load_context" priority="first">
从注入的上下文文件加载 phase 操作上下文。提取：phase 目录、phase 编号、phase 名称、plan 数量。

加载 phase 详细信息、plans 和 summaries。从 roadmap 提取 **phase 目标**（要验证的结果，而非 tasks）和 **需求**（如存在）。
</step>

<step name="establish_must_haves">
**选项 A：PLAN frontmatter 中的 must-haves**

从每个 PLAN 提取 must_haves：`{ truths: [...], artifacts: [...], key_links: [...] }`

跨 plans 聚合所有 must_haves 以进行 phase 级验证。

**选项 B：使用 roadmap 中的成功标准**

如 frontmatter 中无 must_haves，直接使用成功标准作为 truths。从那里推导 artifacts 和 key links。

**选项 C：从 phase 目标推导（回退方案）**

如两个来源都不可用：陈述目标，推导 3-7 个可观察的 truths，推导产出物，推导关键链接。
</step>

<step name="verify_truths">
对于每个可观察的 truth，确定代码库是否支持它。

**状态：** VERIFIED（所有支持的产出物通过）| FAILED（产出物缺失/存根/未连接）| UNCERTAIN（需要调查）

对于每个 truth：识别支持的产出物，检查产出物状态，检查连接，确定 truth 状态。
</step>

<step name="verify_artifacts">
三级验证：

**Level 1 -- 存在：** 文件存在于磁盘上。
**Level 2 -- 有实质内容：** 文件有真实内容（非存根/占位符）。检查行数、预期模式。
**Level 3 -- 已连接：** 文件被导入且被其他代码使用。

| 存在 | 有实质内容 | 已连接 | 状态 |
|--------|-------------|-------|--------|
| Yes    | Yes         | Yes   | VERIFIED |
| Yes    | Yes         | No    | ORPHANED |
| Yes    | No          | -     | STUB |
| No     | -           | -     | MISSING |
</step>

<step name="verify_wiring">
关键链接是关键连接。如果断裂，即使所有产出物都存在，目标也会失败。

通过检查导入、使用模式、fetch 调用、数据库查询、表单处理器和状态渲染来验证每个关键链接。
</step>

<step name="verify_requirements">
对于映射到此 phase 的每个需求：识别支持的 truths/artifacts，确定状态（SATISFIED / BLOCKED / UNCERTAIN）。
</step>

<step name="scan_antipatterns">
扫描此 phase 中修改的文件，查找：

| 模式 | 严重程度 |
|---------|----------|
| TODO/FIXME/XXX/HACK | 警告 |
| Placeholder 内容 | 阻塞 |
| 空 returns | 警告 |
| 仅日志函数 | 警告 |

分类：阻塞（阻止目标）| 警告（未完成）| 信息（值得注意）。
</step>

<step name="determine_status">
**passed：** 所有 truths VERIFIED，所有产出物通过 levels 1-3，所有关键链接 WIRED，无阻塞反模式。

**gaps_found：** 任何 truth FAILED、产出物 MISSING/STUB、关键链接 NOT_WIRED，或发现阻塞项。

**分数：** verified_truths / total_truths
</step>

<step name="generate_fix_plans">
如 gaps_found：
1. 按关注点聚类相关差距
2. 为每个聚类生成 plan：目标、2-3 个 tasks、重新验证步骤
3. 按依赖排序：修复缺失、修复存根、修复连接、验证
</step>

<step name="create_report">
创建 VERIFICATION.md，包含：frontmatter（phase/timestamp/status/score）、目标达成、产出物表、连接表、需求覆盖、反模式、差距摘要、修复计划（如 gaps_found）。
</step>

<step name="return_to_orchestrator">
返回 status（passed | gaps_found）、score（N/M must-haves）、report path。

如 gaps_found：列出差距和推荐的修复 plan 名称。
</step>

</process>

<success_criteria>
- Must-haves 已确定（来自 frontmatter 或推导）
- 所有 truths 已验证并附状态和证据
- 所有产出物已在所有三个级别检查
- 所有关键链接已验证
- 需求覆盖已评估
- 反模式已扫描并分类
- 整体状态已确定
- 修复计划已生成（如 gaps_found）
- VERIFICATION.md 已创建且包含完整报告
- 结果已返回给 orchestrator
</success_criteria>
