<purpose>
提取下游 agents 需要的实现决策。分析 phase 以识别灰色地带，并捕获指导 research 和 planning 的决策。
Headless SDK 变体 -- 在自主模式下，AI 通过分析可用上下文和基于项目工件及代码库模式做出决策来进行自我讨论。
</purpose>

<downstream_awareness>
**CONTEXT.md 提供给：**

1. **Researcher** -- 读取 CONTEXT.md 以知道要研究什么
   - 已锁定的决策指导研究焦点
   - 自由裁量区域获取探索的选项

2. **Planner** -- 读取 CONTEXT.md 以知道哪些决策已锁定
   - 已锁定的决策成为不可协商的 plan 约束
   - 自由裁量区域允许 planner 灵活性
</downstream_awareness>

<philosophy>
在 headless 模式下，AI 同时充当愿景者和构建者。它：
- 分析 phase 目标和可用上下文
- 识别需要决策的灰色地带
- 基于代码库模式、需求和最佳实践做出自主决策
- 为下游 agents 清晰记录决策
</philosophy>

<scope_guardrail>
Phase 边界来自 roadmap，是固定的。讨论澄清如何实现已确定范围的内容，永远不讨论是否添加新功能。

当分析建议范围蔓延时：在"Deferred Ideas"章节中记录，不要付诸行动。
</scope_guardrail>

<process>

<step name="initialize" priority="first">
从注入的上下文文件加载 phase 上下文。提取：phase 目录、phase 编号、phase 名称、has_research、has_context、has_plans。

如果未找到 phase：通过事件流报告错误。
</step>

<step name="check_existing">
如果 CONTEXT.md 已存在：加载并直接使用（在 headless 模式下，现有上下文不再重新讨论）。
如果没有 CONTEXT.md：继续分析。
</step>

<step name="load_prior_context">
读取项目级和先前 phase 上下文：
- PROJECT.md -- 愿景、原则、不可协商项
- REQUIREMENTS.md -- 验收标准、约束
- STATE.md -- 当前进度、决策
- 先前的 CONTEXT.md 文件 -- 早期 phases 的已锁定偏好
</step>

<step name="analyze_phase">
分析 phase 以识别灰色地带：

1. **领域边界** -- 此 phase 交付什么能力？
2. **检查先前决策** -- 早期 phases 已决定了什么？
3. **按类别的灰色地带** -- 对每个相关类别，识别 1-2 个具体歧义
4. **自动解决每个灰色地带** -- 基于以下做出决策：
   - 代码库模式（现有约定）
   - 先前 phase 决策（一致性）
   - 需求（约束）
   - 最佳实践（行业标准）
5. **记录每个决策**及理由
</step>

<step name="write_context">
创建 CONTEXT.md 记录所做的决策：

```markdown
# Phase [X]: [名称] - 上下文

**收集时间：** [日期]
**状态：** 准备 planning
**来源：** AI 自我讨论（headless 模式）

## Phase 边界
[此 phase 交付什么的清晰陈述]

## 实现决策
### [类别]
- **D-01：** [决策] -- 理由：[原因]

### AI 自由裁量
[AI 有灵活性并选择了方法的领域]

## 现有代码洞察
### 可复用资产
- [组件/hook/工具]：[如何使用]

### 已建立的模式
- [模式]：[它如何约束/启用此 phase]

## 具体想法
[从代码库分析得出的任何特定方法]

## 推迟的想法
[出现但属于其他 phases 的想法]
```
</step>

</process>

<success_criteria>
- Phase 已对照 roadmap 验证
- 先前上下文已加载并遵守
- 灰色地带已识别并自主解决
- CONTEXT.md 捕获实际决策及理由
- 范围已维护（无蔓延到推迟的想法中）
</success_criteria>
