# GSD Agent 参考

> 全部 18 个专业 agent —— 角色、工具、生成模式及关系。架构上下文请参阅 [架构](ARCHITECTURE.md)。

---

## 概述

GSD 使用多 agent 架构，其中轻量级 orchestrator（workflow 文件）会生成具有全新 context window 的专业 agent。每个 agent 有明确的角色、受限的工具访问权限，并产出特定的工件。

### Agent 分类

| 分类 | 数量 | Agents |
|------|------|--------|
| Researchers | 3 | project-researcher, phase-researcher, ui-researcher |
| Analyzers | 2 | assumptions-analyzer, advisor-researcher |
| Synthesizers | 1 | research-synthesizer |
| Planners | 1 | planner |
| Roadmappers | 1 | roadmapper |
| Executors | 1 | executor |
| Checkers | 3 | plan-checker, integration-checker, ui-checker |
| Verifiers | 1 | verifier |
| Auditors | 2 | nyquist-auditor, ui-auditor |
| Mappers | 1 | codebase-mapper |
| Debuggers | 1 | debugger |

---

## Agent 详情

### gsd-project-researcher

**角色：** 在创建 roadmap 之前研究领域生态。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:new-project`, `/gsd:new-milestone` |
| **并行度** | 4 个实例（stack、features、architecture、pitfalls） |
| **工具** | Read, Write, Bash, Grep, Glob, WebSearch, WebFetch, mcp (context7) |
| **模型（balanced）** | Sonnet |
| **产出** | `.planning/research/STACK.md`, `FEATURES.md`, `ARCHITECTURE.md`, `PITFALLS.md` |

**能力：**
- Web 搜索获取当前生态信息
- Context7 MCP 集成获取库文档
- 直接将研究文档写入磁盘（减少 orchestrator 上下文负载）

---

### gsd-phase-researcher

**角色：** 在规划之前研究如何实现特定 phase。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:plan-phase` |
| **并行度** | 4 个实例（与 project researcher 相同的关注领域） |
| **工具** | Read, Write, Bash, Grep, Glob, WebSearch, WebFetch, mcp (context7) |
| **模型（balanced）** | Sonnet |
| **产出** | `{phase}-RESEARCH.md` |

**能力：**
- 读取 CONTEXT.md 以聚焦用户决策的研究
- 调查特定 phase 领域的实现模式
- 检测测试基础设施以进行 Nyquist 验证映射

---

### gsd-ui-researcher

**角色：** 为前端 phase 生成 UI 设计合约。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:ui-phase` |
| **并行度** | 单实例 |
| **工具** | Read, Write, Bash, Grep, Glob, WebSearch, WebFetch, mcp (context7) |
| **模型（balanced）** | Sonnet |
| **颜色** | `#E879F9`（fuchsia） |
| **产出** | `{phase}-UI-SPEC.md` |

**能力：**
- 检测设计系统状态（shadcn components.json、Tailwind 配置、现有 tokens）
- 为 React/Next.js/Vite 项目提供 shadcn 初始化
- 仅询问未回答的设计合约问题
- 对第三方组件强制执行 registry 安全门

---

### gsd-assumptions-analyzer

**角色：** 深入分析 phase 的代码库，返回包含证据、置信度及错误后果的结构化假设。

| 属性 | 值 |
|------|----|
| **由谁生成** | `discuss-phase-assumptions` workflow（当 `workflow.discuss_mode = 'assumptions'` 时） |
| **并行度** | 单实例 |
| **工具** | Read, Bash, Grep, Glob |
| **模型（balanced）** | Sonnet |
| **颜色** | Cyan |
| **产出** | 包含决策声明、证据文件路径、置信度的结构化假设 |

**关键行为：**
- 读取 ROADMAP.md 的 phase 描述和先前的 CONTEXT.md 文件
- 搜索与 phase 相关的代码库文件（组件、模式、类似功能）
- 读取 5-15 个最相关的源文件以形成基于证据的假设
- 分类置信度：Confident（代码明确）、Likely（合理推断）、Unclear（多种可能）
- 标记需要外部研究的主题（库兼容性、生态最佳实践）
- 按 tier 校准输出：full_maturity（3-5 个领域）、standard（3-4）、minimal_decisive（2-3）

---

### gsd-advisor-researcher

**角色：** 在 discuss-phase 的 advisor 模式中研究单个灰色地带决策，返回结构化对比表。

| 属性 | 值 |
|------|----|
| **由谁生成** | `discuss-phase` workflow（当 ADVISOR_MODE = true 时） |
| **并行度** | 多实例（每个灰色地带一个） |
| **工具** | Read, Bash, Grep, Glob, WebSearch, WebFetch, mcp (context7) |
| **模型（balanced）** | Sonnet |
| **颜色** | Cyan |
| **产出** | 5 列对比表（选项 / 优点 / 缺点 / 复杂度 / 推荐）及推理段落 |

**关键行为：**
- 使用 Claude 知识、Context7 和 Web 搜索研究单个指定的灰色地带
- 产出真正可行的选项 —— 不用填充性替代方案凑数
- 复杂度列使用影响面 + 风险（从不使用时间估算）
- 推荐是条件性的（"如果 X 则推荐"、"如果 Y 则推荐"）—— 从不进行单一胜者排名
- 按 tier 校准输出：full_maturity（3-5 个选项含成熟度信号）、standard（2-4）、minimal_decisive（2 个选项，果断推荐）

---

### gsd-research-synthesizer

**角色：** 将并行研究人员的输出合并为统一摘要。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:new-project`（4 个 researcher 完成后） |
| **并行度** | 单实例（researcher 完成后顺序执行） |
| **工具** | Read, Write, Bash |
| **模型（balanced）** | Sonnet |
| **颜色** | Purple |
| **产出** | `.planning/research/SUMMARY.md` |

---

### gsd-planner

**角色：** 创建可执行的 phase 计划，含任务分解、依赖分析和目标逆向验证。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:plan-phase`, `/gsd:quick` |
| **并行度** | 单实例 |
| **工具** | Read, Write, Bash, Glob, Grep, WebFetch, mcp (context7) |
| **模型（balanced）** | Opus |
| **颜色** | Green |
| **产出** | `{phase}-{N}-PLAN.md` 文件 |

**关键行为：**
- 读取 PROJECT.md、REQUIREMENTS.md、CONTEXT.md、RESEARCH.md
- 创建 2-3 个原子任务计划，大小适配单个 context window
- 使用 XML 结构和 `<task>` 元素
- 包含 `read_first` 和 `acceptance_criteria` 部分
- 将计划分组为依赖波次

---

### gsd-roadmapper

**角色：** 创建项目 roadmap，含 phase 分解和需求映射。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:new-project` |
| **并行度** | 单实例 |
| **工具** | Read, Write, Bash, Glob, Grep |
| **模型（balanced）** | Sonnet |
| **颜色** | Purple |
| **产出** | `ROADMAP.md` |

**关键行为：**
- 将需求映射到 phase（可追溯性）
- 从需求派生成功标准
- 尊重粒度设置控制 phase 数量
- 验证覆盖范围（每个 v1 需求都映射到一个 phase）

---

### gsd-executor

**角色：** 执行 GSD 计划，含原子 commit、偏差处理和 checkpoint 协议。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:execute-phase`, `/gsd:quick` |
| **并行度** | 多个（wave 内并行，wave 间顺序） |
| **工具** | Read, Write, Edit, Bash, Grep, Glob |
| **模型（balanced）** | Sonnet |
| **颜色** | Yellow |
| **产出** | 代码变更、git commit、`{phase}-{N}-SUMMARY.md` |

**关键行为：**
- 每个计划使用全新的 200K context window
- 精确遵循 XML 任务指令
- 每个完成的任务进行原子 git commit
- 处理 checkpoint 类型：auto、human-verify、decision、human-action
- 在 SUMMARY.md 中报告与计划的偏差
- 验证失败时调用 node repair

---

### gsd-plan-checker

**角色：** 在执行前验证计划是否能达成 phase 目标。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:plan-phase`（验证循环，最多 3 次迭代） |
| **并行度** | 单实例（迭代式） |
| **工具** | Read, Bash, Glob, Grep |
| **模型（balanced）** | Sonnet |
| **颜色** | Green |
| **产出** | PASS/FAIL 判定及具体反馈 |

**8 个验证维度：**
1. 需求覆盖
2. 任务原子性
3. 依赖排序
4. 文件范围
5. 验证命令
6. 上下文适配
7. 缺口检测
8. Nyquist 合规（启用时）

---

### gsd-integration-checker

**角色：** 验证跨 phase 集成和端到端流程。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:audit-milestone` |
| **并行度** | 单实例 |
| **工具** | Read, Bash, Grep, Glob |
| **模型（balanced）** | Sonnet |
| **颜色** | Blue |
| **产出** | 集成验证报告 |

---

### gsd-ui-checker

**角色：** 根据质量维度验证 UI-SPEC.md 设计合约。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:ui-phase`（验证循环，最多 2 次迭代） |
| **并行度** | 单实例 |
| **工具** | Read, Bash, Glob, Grep |
| **模型（balanced）** | Sonnet |
| **颜色** | `#22D3EE`（cyan） |
| **产出** | BLOCK/FLAG/PASS 判定 |

---

### gsd-verifier

**角色：** 通过目标逆向分析验证 phase 目标达成情况。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:execute-phase`（所有 executor 完成后） |
| **并行度** | 单实例 |
| **工具** | Read, Write, Bash, Grep, Glob |
| **模型（balanced）** | Sonnet |
| **颜色** | Green |
| **产出** | `{phase}-VERIFICATION.md` |

**关键行为：**
- 根据 phase 目标检查代码库，而非仅检查任务完成度
- PASS/FAIL 配具体证据
- 记录问题供 `/gsd:verify-work` 处理

---

### gsd-nyquist-auditor

**角色：** 通过生成测试填补 Nyquist 验证缺口。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:validate-phase` |
| **并行度** | 单实例 |
| **工具** | Read, Write, Edit, Bash, Grep, Glob |
| **模型（balanced）** | Sonnet |
| **产出** | 测试文件、更新的 `VALIDATION.md` |

**关键行为：**
- 永不修改实现代码 —— 仅修改测试文件
- 每个缺口最多 3 次尝试
- 将实现 bug 标记为需用户处理的升级事项

---

### gsd-ui-auditor

**角色：** 对已实现的前端代码进行回顾性 6 柱视觉审计。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:ui-review` |
| **并行度** | 单实例 |
| **工具** | Read, Write, Bash, Grep, Glob |
| **模型（balanced）** | Sonnet |
| **颜色** | `#F472B6`（pink） |
| **产出** | `{phase}-UI-REVIEW.md` 及评分 |

**6 个审计柱（1-4 分）：**
1. 文案
2. 视觉
3. 颜色
4. 排版
5. 间距
6. 体验设计

---

### gsd-codebase-mapper

**角色：** 探索代码库并编写结构化分析文档。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:map-codebase` |
| **并行度** | 4 个实例（tech、architecture、quality、concerns） |
| **工具** | Read, Bash, Grep, Glob, Write |
| **模型（balanced）** | Haiku |
| **颜色** | Cyan |
| **产出** | `.planning/codebase/*.md`（7 个文档） |

**关键行为：**
- 只读探索 + 结构化输出
- 直接将文档写入磁盘
- 无需推理 —— 从文件内容中提取模式

---

### gsd-debugger

**角色：** 使用科学方法调查 bug，具有持久化状态。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:debug`, `/gsd:verify-work`（处理失败时） |
| **并行度** | 单实例（交互式） |
| **工具** | Read, Write, Edit, Bash, Grep, Glob, WebSearch |
| **模型（balanced）** | Sonnet |
| **颜色** | Orange |
| **产出** | `.planning/debug/*.md`、knowledge-base 更新 |

**Debug 会话生命周期：**
`gathering` → `investigating` → `fixing` → `verifying` → `awaiting_human_verify` → `resolved`

**关键行为：**
- 跟踪假设、证据和已排除的理论
- 状态在 context 重置后持久化
- 标记为已解决前需要人工验证
- 解决后追加到持久化 knowledge base
- 新会话时查阅 knowledge base

---

### gsd-user-profiler

**角色：** 跨 8 个行为维度分析会话消息，生成评分化的开发者画像。

| 属性 | 值 |
|------|----|
| **由谁生成** | `/gsd:profile-user` |
| **并行度** | 单实例 |
| **工具** | Read |
| **模型（balanced）** | Sonnet |
| **颜色** | Magenta |
| **产出** | `USER-PROFILE.md`, `/gsd:dev-preferences`, `CLAUDE.md` 画像部分 |

**行为维度：**
沟通风格、决策模式、调试方法、UX 偏好、技术选型、挫折触发点、学习风格、解释深度。

**关键行为：**
- 只读 agent —— 分析提取的会话数据，不修改文件
- 产出带置信度和证据引用的评分明细
- 当会话历史不可用时使用问卷回退方案

---

## Agent 工具权限总结

| Agent | Read | Write | Edit | Bash | Grep | Glob | WebSearch | WebFetch | MCP |
|-------|------|-------|------|------|------|------|-----------|----------|-----|
| project-researcher | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| phase-researcher | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| ui-researcher | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| assumptions-analyzer | ✓ | | | ✓ | ✓ | ✓ | | | |
| advisor-researcher | ✓ | | | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| research-synthesizer | ✓ | ✓ | | ✓ | | | | | |
| planner | ✓ | ✓ | | ✓ | ✓ | ✓ | | ✓ | ✓ |
| roadmapper | ✓ | ✓ | | ✓ | ✓ | ✓ | | | |
| executor | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | | |
| plan-checker | ✓ | | | ✓ | ✓ | ✓ | | | |
| integration-checker | ✓ | | | ✓ | ✓ | ✓ | | | |
| ui-checker | ✓ | | | ✓ | ✓ | ✓ | | | |
| verifier | ✓ | ✓ | | ✓ | ✓ | ✓ | | | |
| nyquist-auditor | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | | |
| ui-auditor | ✓ | ✓ | | ✓ | ✓ | ✓ | | | |
| codebase-mapper | ✓ | ✓ | | ✓ | ✓ | ✓ | | | |
| debugger | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | |
| user-profiler | ✓ | | | | | | | | |

**最小权限原则：**
- Checkers 是只读的（无 Write/Edit）—— 它们评估，从不修改
- Researchers 有 Web 访问 —— 它们需要当前生态信息
- Executors 有 Edit —— 它们修改代码但无 Web 访问
- Mappers 有 Write —— 它们编写分析文档但无 Edit（不修改代码）
