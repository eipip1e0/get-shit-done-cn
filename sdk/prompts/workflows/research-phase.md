<purpose>
研究如何实现一个 phase。生成供 planner 使用的 RESEARCH.md。
Headless SDK 变体 -- 自主运行，无需交互式提示。
</purpose>

<process>

<step name="resolve_model">
使用 SDK 会话提供的模型配置。无交互式模型选择。
</step>

<step name="validate_phase">
使用上下文文件验证 phase 存在于 roadmap 中。如未找到：通过事件流报告错误。
</step>

<step name="check_existing_research">
检查此 phase 的 RESEARCH.md 是否已存在。如存在且未请求强制刷新：使用现有，跳过 research。
</step>

<step name="gather_phase_context">
从注入的上下文文件加载 phase 上下文：
- 上下文文件（CONTEXT.md）-- 用户决策
- 需求文件（REQUIREMENTS.md）-- 项目需求
- 状态文件（STATE.md）-- 项目决策和历史
</step>

<step name="spawn_researcher">
使用 phase researcher agent 定义执行 research。提供：
- Phase 编号和名称
- Phase 描述和目标
- 需要读取的上下文文件
- RESEARCH.md 的输出路径

Researcher 调查 phase 的技术领域，识别标准技术栈、模式、陷阱，并写入 RESEARCH.md。
</step>

<step name="handle_return">
处理 researcher 结果：
- **RESEARCH COMPLETE** -- 研究文件已写入，继续下一步 phase 步骤
- **RESEARCH BLOCKED** -- 记录 blocker，向事件流报告
- **RESEARCH INCONCLUSIVE** -- 记录发现，用可用上下文继续
</step>

</process>
