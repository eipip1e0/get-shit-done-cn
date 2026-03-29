# Discovery 模板

用于 `.planning/phases/XX-name/DISCOVERY.md` 的模板 — 用于库/选项决策的浅层调查。

**目的：** 回答 "应该使用哪个库/选项" 的问题，在 plan-phase 中进行强制性 discovery。

对于深度生态系统调查（"专家如何构建这个"），使用 `/gsd:research-phase` 生成 RESEARCH.md。

---

## 文件模板

```markdown
---
phase: XX-name
type: discovery
topic: [discovery 主题]
---

<session_initialization>
开始 discovery 前，验证今天的日期：
!`date +%Y-%m-%d`

搜索 "current" 或 "latest" 信息时使用此日期。
示例：如果今天是 2025-11-22，搜索 "2025" 而非 "2024"。
</session_initialization>

<discovery_objective>
发现 [topic] 以指导 [phase name] 实现。

目的：[这支持什么决策/实现]
范围：[边界]
输出：包含推荐的 DISCOVERY.md
</discovery_objective>

<discovery_scope>
<include>
- [要回答的问题]
- [要调查的领域]
- [如需要，具体的比较]
</include>

<exclude>
- [不在本次 discovery 范围内]
- [推迟到实现 phase]
</exclude>
</discovery_scope>

<discovery_protocol>

**来源优先级：**
1. **Context7 MCP** — 用于库/框架文档（当前、权威）
2. **官方文档** — 用于特定平台或未索引的库
3. **WebSearch** — 用于比较、趋势、社区模式（验证所有发现）

**质量清单：**
完成 discovery 前验证：
- [ ] 所有声明都有权威来源（Context7 或官方文档）
- [ ] 否定声明（"X 不可能"）用官方文档验证
- [ ] API 语法/配置来自 Context7 或官方文档（绝不仅靠 WebSearch）
- [ ] WebSearch 发现用权威来源交叉验证
- [ ] 检查最近的更新/changelog 是否有 breaking changes
- [ ] 考虑了替代方案（不只是找到的第一个解决方案）

**置信度级别：**
- 高：Context7 或官方文档确认
- 中：WebSearch + Context7/官方文档确认
- 低：仅 WebSearch 或仅训练知识（标记待验证）

</discovery_protocol>


<output_structure>
创建 `.planning/phases/XX-name/DISCOVERY.md`：

```markdown
# [主题] Discovery

## 摘要
[2-3 段执行摘要 — 研究了什么、发现了什么、推荐什么]

## 主要推荐
[做什么以及为什么 — 具体且可操作]

## 考虑的替代方案
[评估了什么其他方案以及为何未选择]

## 关键发现

### [类别 1]
- [带来源 URL 和与我们案例相关性的发现]

### [类别 2]
- [带来源 URL 和相关性的发现]

## 代码示例
[相关实现模式（如适用）]

## 元数据

<metadata>
<confidence level="high|medium|low">
[为何此置信度级别 — 基于来源质量和验证]
</confidence>

<sources>
- [使用的主要权威来源]
</sources>

<open_questions>
[无法确定或需要在实现期间验证的内容]
</open_questions>

<validation_checkpoints>
[如果置信度为低或中，列出实现期间需验证的具体事项]
</validation_checkpoints>
</metadata>
```
</output_structure>

<success_criteria>
- 所有范围问题都有权威来源回答
- 质量清单项已完成
- 明确的主要推荐
- 低置信度发现标记了验证 checkpoint
- 准备好用于 PLAN.md 创建
</success_criteria>

<guidelines>
**何时使用 discovery：**
- 技术选择不明确（库 A 对比 B）
- 不熟悉的集成需要最佳实践
- 需要 API/库调查
- 单个决策待定

**何时不使用：**
- 已建立的模式（CRUD、使用已知库的 auth）
- 实现细节（推迟到执行）
- 可从现有项目上下文回答的问题

**何时改用 RESEARCH.md：**
- 小众/复杂领域（3D、游戏、音频、shaders）
- 需要生态系统知识，不仅仅是库选择
- "专家如何构建这个" 的问题
- 使用 `/gsd:research-phase` 处理这些
</guidelines>
