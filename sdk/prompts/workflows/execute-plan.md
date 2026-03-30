<purpose>
执行 phase plan（PLAN.md）并创建结果摘要（SUMMARY.md）。
Headless SDK 变体 -- 自主运行，无需交互式 checkpoint 或用户提示。
</purpose>

<process>

<step name="init_context" priority="first">
从会话的注入上下文文件加载执行上下文。提取：phase 目录、phase 编号、plans、summaries、未完成的 plans、state 路径、config 路径。

如果 planning 目录缺失：通过事件流报告错误。
</step>

<step name="identify_plan">
找到第一个没有匹配 SUMMARY 的 PLAN。支持小数 phases（例如 `01.1-hotfix/`）。

自主进行 -- 无需用户确认。
</step>

<step name="record_start_time">
记录 plan 开始时间戳以进行时长跟踪。
</step>

<step name="parse_segments">
检查 plan 中的 checkpoint 类型：

**按 checkpoint 类型路由：**

| Checkpoints | 模式 | 执行 |
|-------------|---------|-----------|
| 无 | A（自主） | 执行完整 plan + SUMMARY |
| 仅验证 | B（分段） | 自主执行分段；记录验证结果而非暂停 |
| 决策 | C（主要） | 基于可用上下文自主做出决策 |

在 headless 模式下，所有 checkpoint 类型都自主处理：
- **human-verify** checkpoints：运行自动化验证，记录结果，继续
- **decision** checkpoints：选择推荐选项（第一个选项），记录选择，继续
- **human-action** checkpoints：如需要凭据/认证则记录为 blocker；否则继续以尽力自动化
</step>

<step name="load_prompt">
读取 PLAN.md 文件。这就是执行说明。精确遵循。

**如果 plan 包含 `<interfaces>` 块：** 直接使用预提取的类型定义 -- 不要重新读取源文件以发现类型。
</step>

<step name="execute">
偏差是正常的 -- 通过以下规则处理。

1. 从 prompt 读取上下文文件
2. 按 task：
   - **强制 read_first 门控：** 如果 task 有 `<read_first>` 字段，在编辑前读取每个列出的文件。
   - `type="auto"`：带偏差规则实现。验证 done 标准。
   - `type="checkpoint:*"`：按上面的 parse_segments 路由自主处理。
   - **强制 acceptance_criteria 检查：** 完成每个 task 后，在移动到下一个 task 前验证每个标准。
3. 运行 `<verification>` 检查
4. 确认 `<success_criteria>` 满足
5. 在 Summary 中记录偏差
</step>

<authentication_gates>
执行期间的认证错误是交互点，不是失败。

**指标：** "Not authenticated"、"Unauthorized"、401/403、"Please run {tool} login"、"Set {ENV_VAR}"

**Headless 协议：**
1. 识别认证门控
2. 记录认证需求为 blocker 事件
3. 继续处理剩余的非阻塞 tasks
4. 在 summary 中报告被阻塞的 tasks
</authentication_gates>

<deviation_rules>
| 规则 | 触发条件 | 操作 | 权限 |
|------|---------|--------|------------|
| **1: Bug** | 错误行为、错误、类型错误、安全漏洞 | 内联修复，跟踪 `[Rule 1 - Bug]` | 自动 |
| **2: 缺失关键项** | 缺少错误处理、验证、认证、CSRF/CORS | 内联添加，跟踪 `[Rule 2 - Missing Critical]` | 自动 |
| **3: 阻塞** | 阻止完成：缺少依赖、错误类型、断裂的导入 | 修复阻塞项，跟踪 `[Rule 3 - Blocking]` | 自动 |
| **4: 架构** | 结构性变更：新数据库表、schema 变更、新服务 | 记录为 blocker 事件；不要自主进行架构变更 | 报告 |
</deviation_rules>

<step name="verification_failure_gate">
如果验证失败，尝试自主修复：
1. 分析失败
2. 尝试修复（预算：2 次尝试）
3. 如修复成功：继续
4. 如修复用尽：记录失败，继续处理剩余 tasks，在 summary 中报告
</step>

<step name="create_summary">
创建 SUMMARY.md，包含：
- Frontmatter：phase、plan、subsystem、tags、dependency graph、tech-stack、key-files、key-decisions、duration、completion timestamp
- 有实质内容的一句话（非模糊）
- Task 完成详情
- 偏差文档
- 来自认证门控或架构决策的任何被阻塞项目
</step>

</process>

<success_criteria>
- PLAN.md 中的所有 tasks 已完成（或被阻塞项目已记录）
- 所有验证通过（或失败已记录）
- SUMMARY.md 已创建且包含实质内容
- 偏差已跟踪并记录
</success_criteria>
