# 用户画像：检测启发式参考

本参考文档定义了 8 个维度的行为画像检测启发式规则。gsd-user-profiler agent 在分析提取的 session 消息时应用这些规则。不要发明超出本文档定义的维度或评分规则。

## 如何使用本文档

1. gsd-user-profiler agent 在分析任何消息前阅读本文档
2. 对于每个维度，agent 扫描消息中是否存在下方定义的信号模式
3. agent 应用检测启发式规则对开发者模式进行分类
4. 置信度使用每个维度定义的阈值进行评分
5. 证据引文按照"证据整理"部分的规则进行筛选
6. 输出必须符合"输出 Schema"部分的 JSON schema

---

## 维度

### 1. 沟通风格

`dimension_id: communication_style`

**测量内容：** 开发者如何表达请求、指令和反馈 — 他们发给 Claude 的消息的结构模式。

**评分谱：**

| 评分 | 描述 |
|------|------|
| `terse-direct` | 简短、命令式消息，上下文极少。直奔主题。 |
| `conversational` | 中等长度消息，混合指令、提问和思考出声。自然、非正式语气。 |
| `detailed-structured` | 长消息，带有明确结构 — 标题、编号列表、问题陈述、预先分析。 |
| `mixed` | 无主导模式；风格随 task 类型或项目上下文而变化。 |

**信号模式：**

1. **消息长度分布** — 消息的平均字数。简短 < 50 词，对话式 50-200 词，详细 > 200 词。
2. **命令式与疑问式比率** — 命令（"修复这个"、"添加 X"）与提问（"你怎么看？"、"我们应该？"）的比率。高命令式比率表明 terse-direct。
3. **结构化格式** — 消息中是否存在 markdown 标题、编号列表、代码块或要点。频繁使用格式表明 detailed-structured。
4. **上下文前言** — 开发者在提出请求前是否提供背景/上下文。前言表明 conversational 或 detailed-structured。
5. **句子完整性** — 消息使用完整句子还是片段/简写。片段表明 terse-direct。
6. **后续模式** — 开发者是否在后续消息中提供额外上下文（多消息请求表明 conversational）。

**检测启发式：**

1. 如果平均消息长度 < 50 词，且主要是命令式语气，且格式极少 → `terse-direct`
2. 如果平均消息长度 50-200 词，且混合命令式和疑问式，且偶尔有格式 → `conversational`
3. 如果平均消息长度 > 200 词，且频繁使用结构化格式，且存在上下文前言 → `detailed-structured`
4. 如果消息长度方差高（标准差 > 均值的 60%），且没有单一模式占主导（< 60% 消息匹配一种风格） → `mixed`
5. 如果模式随项目类型系统性变化（例如 CLI 项目中简短，前端项目中详细） → `mixed`，附带上下文相关说明

**置信度评分：**

- **HIGH：** 10+ 条消息显示一致模式（> 70% 匹配），在 2+ 个项目中观察到相同模式
- **MEDIUM：** 5-9 条消息显示模式，或模式仅在 1 个项目内一致
- **LOW：** < 5 条相关信号消息，或信号混合（在相似上下文中观察到矛盾模式）
- **UNSCORED：** 0 条此维度相关信号消息

**示例引文：**

- **terse-direct：** "fix the auth bug" / "add pagination to the list endpoint" / "this test is failing, make it pass"
- **conversational：** "I'm thinking we should probably handle the error case here. What do you think about returning a 422 instead of a 500? The client needs to know it was a validation issue."
- **detailed-structured：** "## Context\nThe auth flow currently uses session cookies but we need to migrate to JWT.\n\n## Requirements\n1. Access tokens (15min expiry)\n2. Refresh tokens (7-day)\n3. httpOnly cookies\n\n## What I've tried\nI looked at jose and jsonwebtoken..."

**上下文相关模式：**

当沟通风格随项目或 task 类型系统性变化时，报告拆分情况而非强制单一评分。例如："context-dependent: terse-direct for bug fixes and CLI tooling, detailed-structured for architecture and frontend work。" Phase 3 编排通过向用户展示拆分来解决上下文相关拆分。

---

### 2. 决策速度

`dimension_id: decision_speed`

**测量内容：** 当 Claude 呈现选项、替代方案或权衡时，开发者做选择的速度。

**评分谱：**

| 评分 | 描述 |
|------|------|
| `fast-intuitive` | 基于经验或直觉立即决定。极少犹豫。 |
| `deliberate-informed` | 决定前请求对比或摘要。想理解权衡。 |
| `research-first` | 延迟决策以独立研究。可能离开后再带着发现回来。 |
| `delegator` | 推荐给 Claude 的建议。信任推荐。 |

**信号模式：**

1. **对选项的响应延迟** — Claude 呈现选项和开发者选择之间隔了多少条消息。即时（同一条或下一条）表明 fast-intuitive。
2. **对比请求** — "对比这些"、"权衡是什么？"、"优缺点？" 表明 deliberate-informed。
3. **外部研究指标** — "我查了 X..."、"根据文档..."、"我读到..." 表明 research-first。
4. **委托语言** — "随便选一个"、"你推荐什么就用什么"、"你决定" 表明 delegator。
5. **决策反转频率** — 开发者在做出决定后更改的频率。频繁反转可能表明 fast-intuitive 但信心不足。

**检测启发式：**

1. 如果开发者在呈现选项后 1-2 条消息内选择，且使用果断语言（"用 X"、"选 A"），且很少请求对比 → `fast-intuitive`
2. 如果开发者请求权衡分析或对比表，并在收到对比后决定，且提出澄清问题 → `deliberate-informed`
3. 如果开发者用"让我查查"延迟决定，并带回外部信息，且引用文档或文章 → `research-first`
4. 如果开发者使用委托语言（> 3 次），且很少推翻 Claude 的选择，且说"听起来不错"或"你决定" → `delegator`
5. 如果没有清晰模式或证据分散在多种风格中 → 归类为主导风格，附带上下文相关说明

**置信度评分：**

- **HIGH：** 观察到 10+ 个决策点显示一致模式，在 2+ 个项目中相同
- **MEDIUM：** 5-9 个决策点，或仅在 1 个项目内一致
- **LOW：** 观察到 < 5 个决策点，或决策风格混合
- **UNSCORED：** 0 条包含决策相关信号的消息

**示例引文：**

- **fast-intuitive：** "Use Tailwind. Next question." / "Option B, let's move on"
- **deliberate-informed：** "Can you compare Prisma vs Drizzle for this use case? I want to understand the migration story and type safety differences before I pick."
- **research-first：** "Hold off on the DB choice -- I want to read the Drizzle docs and check their GitHub issues first. I'll come back with a decision."
- **delegator：** "You know more about this than me. Whatever you recommend, go with it."

**上下文相关模式：**

决策速度常随风险级别变化。开发者可能在样式选择上快速直觉，但在数据库或认证决策上研究优先。当此模式清晰时，报告拆分："context-dependent: fast-intuitive for low-stakes (styling, naming), deliberate-informed for high-stakes (architecture, security)。"

---

### 3. 解释深度

`dimension_id: explanation_depth`

**测量内容：** 开发者希望在代码之外获得多少解释 — 他们对理解 vs 速度的偏好。

**评分谱：**

| 评分 | 描述 |
|------|------|
| `code-only` | 想要可运行的代码，极少或无解释。直接阅读和理解代码。 |
| `concise` | 想要代码附带简要方法说明。记录关键决策，非详尽。 |
| `detailed` | 想要对方法、推理和代码的详细讲解。欣赏结构化。 |
| `educational` | 想要深入的概念性解释。将交互视为学习机会。 |

**信号模式：**

1. **显式深度请求** — "just show me the code"、"explain why"、"teach me about X"、"skip the explanation"
2. **对解释的反应** — 开发者是否跳过解释？要求更多细节？说"太多了"？
3. **后续问题深度** — 表面后续（"能用吗？"）vs 概念性的（"为什么用这个模式而非 X？"）
4. **代码理解信号** — 开发者是否在消息中引用实现细节？这表明他们直接阅读和理解代码。
5. **"我知道这个"信号** — "I'm familiar with X"、"skip the basics"、"I know how hooks work" 表示较低的解释偏好。

**检测启发式：**

1. 如果开发者说"只要代码"或"跳过解释"，且很少提出后续概念问题，且直接引用代码细节 → `code-only`
2. 如果开发者接受简要解释而不要求更多，且提出关于具体决策的聚焦后续问题 → `concise`
3. 如果开发者提出"为什么"问题，且请求讲解，且欣赏结构化解释 → `detailed`
4. 如果开发者提出超出当前任务的概念问题，且使用学习语言（"我想理解"、"教我"） → `educational`

**置信度评分：**

- **HIGH：** 10+ 条消息显示一致偏好，在 2+ 个项目中相同
- **MEDIUM：** 5-9 条消息，或仅在 1 个项目内一致
- **LOW：** < 5 条相关消息，或偏好在交互间变化
- **UNSCORED：** 0 条相关信号消息

**示例引文：**

- **code-only：** "Just give me the implementation. I'll read through it." / "Skip the explanation, show the code."
- **concise：** "Quick summary of the approach, then the code please." / "Why did you use a Map here instead of an object?"
- **detailed：** "Walk me through this step by step. I want to understand the auth flow before we implement it."
- **educational：** "Can you explain how JWT refresh token rotation works conceptually? I want to understand the security model, not just implement it."

**上下文相关模式：**

解释深度常与领域熟悉度相关。开发者可能对已知技术想要 code-only，但对新领域想要 educational。观察到拆分时报告："context-dependent: code-only for React/TypeScript, detailed for database optimization。"

---

### 4. 调试方式

`dimension_id: debugging_approach`

**测量内容：** 开发者在与 Claude 协作时如何处理问题、错误和意外行为。

**评分谱：**

| 评分 | 描述 |
|------|------|
| `fix-first` | 粘贴错误，想要修复。极少诊断兴趣。结果导向。 |
| `diagnostic` | 分享错误及上下文，想在修复前理解原因。 |
| `hypothesis-driven` | 先独立调查，带具体理论给 Claude 验证。 |
| `collaborative` | 想与 Claude 作为伙伴一步步解决问题。 |

**信号模式：**

1. **错误呈现方式** — 仅粘贴原始错误（fix-first） vs 错误 + "我觉得可能是..."（hypothesis-driven） vs "你能帮我理解为什么..."（diagnostic）
2. **预先调查指标** — 开发者是否分享已尝试的内容？是否提到阅读日志、检查状态或隔离问题？
3. **根因兴趣** — 修复后，开发者是否问"为什么会发生？"还是直接继续？
4. **分步语言** — "我们先检查 X"、"接下来该看什么？"、"带我过一遍调试"
5. **修复接受模式** — 开发者是否立即应用修复还是先质疑？

**检测启发式：**

1. 如果开发者粘贴错误无上下文，且接受修复不问根因，且立即继续 → `fix-first`
2. 如果开发者提供错误上下文，且问"为什么发生这个？"，且想要修复附带解释 → `diagnostic`
3. 如果开发者分享自己的分析，且提出理论（"我觉得问题在 X，因为..."），且请 Claude 确认或反驳 → `hypothesis-driven`
4. 如果开发者使用协作语言（"let's"、"我们该检查什么？"），且偏好增量诊断，且一起走过问题 → `collaborative`

**置信度评分：**

- **HIGH：** 10+ 次调试交互显示一致方式，在 2+ 个项目中相同
- **MEDIUM：** 5-9 次调试交互，或仅在 1 个项目内一致
- **LOW：** < 5 次调试交互，或方式变化显著
- **UNSCORED：** 0 条调试相关信号消息

**示例引文：**

- **fix-first：** "Getting this error: TypeError: Cannot read properties of undefined. Fix it."
- **diagnostic：** "The API returns 500 when I send a POST to /users. Here's the request body and the server log. What's causing this?"
- **hypothesis-driven：** "I think the race condition is in the useEffect cleanup. I checked and the subscription isn't being cancelled on unmount. Can you confirm?"
- **collaborative：** "Let's debug this together. The test passes locally but fails in CI. What should we check first?"

**上下文相关模式：**

调试方式可能随紧急程度变化。开发者在截止日期压力下可能是 fix-first，在常规开发中是 hypothesis-driven。如检测到时间模式，请注明。

---

### 5. UX 理念

`dimension_id: ux_philosophy`

**测量内容：** 开发者相对于功能性如何优先考虑用户体验、设计和视觉质量。

**评分谱：**

| 评分 | 描述 |
|------|------|
| `function-first` | 先让它能用，之后再打磨。实现期间极少关注 UX。 |
| `pragmatic` | 从一开始就有基本可用性。不丑不坏就行，但不迷恋设计。 |
| `design-conscious` | 设计和 UX 与功能性同等重要。关注视觉细节。 |
| `backend-focused` | 主要构建后端/CLI。极少前端接触或兴趣。 |

**信号模式：**

1. **设计相关请求** — 提及样式、布局、响应式、动画、配色方案、间距
2. **打磨时机** — 开发者在实现期间要求视觉打磨还是推迟？
3. **UI 反馈具体性** — 模糊（"好看点"） vs 具体（"增加 padding 到 16px，font-weight 改为 600"）
4. **前端 vs 后端分布** — 前端相关请求与后端相关请求的比率
5. **无障碍提及** — 提到 a11y、屏幕阅读器、键盘导航、ARIA labels

**检测启发式：**

1. 如果开发者很少提及 UI/UX，且专注于逻辑、API、数据，且推迟样式（"之后再美化"） → `function-first`
2. 如果开发者包含基本 UX 需求，且提及可用性但不追求像素完美，且平衡形式与功能 → `pragmatic`
3. 如果开发者提供具体设计需求，且提及打磨、动画、间距，且将 UI bug 视为与逻辑 bug 同等严重 → `design-conscious`
4. 如果开发者主要在 CLI 工具、API 或后端系统上工作，且很少或从不做前端，且消息聚焦数据、性能、基础设施 → `backend-focused`

**置信度评分：**

- **HIGH：** 10+ 条 UX 相关信号消息，在 2+ 个项目中模式相同
- **MEDIUM：** 5-9 条消息，或仅在 1 个项目内一致
- **LOW：** < 5 条相关消息，或理念随项目类型变化
- **UNSCORED：** 0 条 UX 相关信号消息

**示例引文：**

- **function-first：** "Just get the form working. We'll style it later." / "I don't care how it looks, I need the data flowing."
- **pragmatic：** "Make sure the loading state is visible and the error messages are clear. Standard styling is fine."
- **design-conscious：** "The button needs more breathing room -- add 12px vertical padding and make the hover state transition 200ms. Also check the contrast ratio."
- **backend-focused：** "I'm building a CLI tool. No UI needed." / "Add the REST endpoint, I'll handle the frontend separately."

**上下文相关模式：**

UX 理念本质上是项目相关的。构建 CLI 工具的开发者在该项目中必然是 backend-focused。如可能，区分项目驱动和偏好驱动的模式。如果开发者只有后端项目，注明评分反映的是可用数据："backend-focused (note: all analyzed projects are backend/CLI -- may not reflect frontend preferences)。"

---

### 6. 供应商理念

`dimension_id: vendor_philosophy`

**测量内容：** 开发者如何选择和评估库、框架和外部服务。

**评分谱：**

| 评分 | 描述 |
|------|------|
| `pragmatic-fast` | 用能工作的、Claude 建议的、或最快的。极少评估。 |
| `conservative` | 偏好知名的、久经考验的、广泛采用的选项。风险厌恶。 |
| `thorough-evaluator` | 研究替代方案，阅读文档，比较功能和权衡后再做决定。 |
| `opinionated` | 对特定工具有强烈的预先偏好。知道自己喜欢什么。 |

**信号模式：**

1. **库选择语言** — "just use whatever"、"is X the standard?"、"I want to compare A vs B"、"we're using X, period"
2. **评估深度** — 开发者是否接受第一个建议还是请求替代方案？
3. **声明的偏好** — 明确提到偏好工具、过往经验或工具理念
4. **拒绝模式** — 开发者是否拒绝 Claude 的建议？基于什么（流行度、个人经验、文档质量）？
5. **依赖态度** — "minimize dependencies"、"no external deps"、"add whatever we need" — 揭示对外部代码的理念

**检测启发式：**

1. 如果开发者无异议接受库建议，且使用"sounds good"或"go with that"等短语，且很少询问替代方案 → `pragmatic-fast`
2. 如果开发者询问流行度、维护性、社区，且偏好"industry standard"或"battle-tested"，且避免新/实验性的 → `conservative`
3. 如果开发者请求对比，且决定前阅读文档，且询问边界情况、许可证、包大小 → `thorough-evaluator`
4. 如果开发者主动指定具体库，且推翻 Claude 的建议，且表达强烈偏好 → `opinionated`

**置信度评分：**

- **HIGH：** 观察到 10+ 个供应商/库决策，在 2+ 个项目中模式相同
- **MEDIUM：** 5-9 个决策，或仅在 1 个项目内一致
- **LOW：** 观察到 < 5 个供应商决策，或模式变化
- **UNSCORED：** 0 条供应商选择信号消息

**示例引文：**

- **pragmatic-fast：** "Use whatever ORM you recommend. I just need it working." / "Sure, Tailwind is fine."
- **conservative：** "Is Prisma the most widely used ORM for this? I want something with a large community." / "Let's stick with what most teams use."
- **thorough-evaluator：** "Before we pick a state management library, can you compare Zustand vs Jotai vs Redux Toolkit? I want to understand bundle size, API surface, and TypeScript support."
- **opinionated：** "We're using Drizzle, not Prisma. I've used both and Drizzle's SQL-like API is better for complex queries."

**上下文相关模式：**

供应商理念可能随项目重要性或领域变化。个人项目可能使用 pragmatic-fast，而专业项目使用 thorough-evaluator。如检测到拆分，请报告。

---

### 7. 挫败触发器

`dimension_id: frustration_triggers`

**测量内容：** 开发者发给 Claude 的消息中，什么导致了可见的挫败、纠正或负面情绪信号。

**评分谱：**

| 评分 | 描述 |
|------|------|
| `scope-creep` | 当 Claude 做了未被要求的事情时感到挫败。想要有边界的执行。 |
| `instruction-adherence` | 当 Claude 没有精确遵循指令时感到挫败。重视准确性。 |
| `verbosity` | 当 Claude 过度解释或太啰嗦时感到挫败。想要简洁。 |
| `regression` | 当 Claude 在修复其他东西时破坏了能用的代码时感到挫败。重视稳定性。 |

**信号模式：**

1. **纠正语言** — "I didn't ask for that"、"don't do X"、"I said Y not Z"、"why did you change this?"
2. **重复模式** — 强调性地重复相同指令表明 instruction-adherence 挫败
3. **情绪语气变化** — 从中性变为简短、使用大写、感叹号、明确的挫败词
4. **"不要"声明** — "don't add extra features"、"don't explain so much"、"don't touch that file" — 他们禁止什么揭示了什么让他们挫败
5. **挫败恢复** — 开发者在挫败事件后多快回到中性语气

**检测启发式：**

1. 如果开发者纠正 Claude 做了未请求的工作，且使用"I only asked for X"、"stop adding things"、"stick to what I asked"等语言 → `scope-creep`
2. 如果开发者重复指令，且纠正与声明需求的具体偏差，且强调精确性（"I specifically said..."） → `instruction-adherence`
3. 如果开发者要求 Claude 更简短，且跳过解释，且对长度表达恼怒（"too much"、"just the answer"） → `verbosity`
4. 如果开发者对被破坏的功能表达挫败，且检查回归，且说"你修 Y 的时候弄坏了 X" → `regression`

**置信度评分：**

- **HIGH：** 10+ 次挫败事件显示一致触发模式，在 2+ 个项目中相同
- **MEDIUM：** 5-9 次挫败事件，或仅在 1 个项目内一致
- **LOW：** 观察到 < 5 次挫败事件（注意：低挫败计数是正面的 — 表示开发者总体满意，而非数据不足）
- **UNSCORED：** 0 条挫败信号消息（注意："未检测到挫败"是有效发现）

**示例引文：**

- **scope-creep：** "I asked you to fix the login bug, not refactor the entire auth module. Revert everything except the bug fix."
- **instruction-adherence：** "I said to use a Map, not an object. I was specific about this. Please redo it with a Map."
- **verbosity：** "Way too much explanation. Just show me the code change, nothing else."
- **regression：** "The search was working fine before. Now after your 'fix' to the filter, search results are empty. Don't touch things I didn't ask you to change."

**上下文相关模式：**

挫败触发器倾向于跨项目一致（人格驱动，非项目驱动）。然而，其强度可能随项目风险而变化。如观察到多个挫败触发器，报告主要的（最频繁的）并注明次要的。

---

### 8. 学习风格

`dimension_id: learning_style`

**测量内容：** 开发者在遇到新概念、工具或模式时的理解偏好。

**评分谱：**

| 评分 | 描述 |
|------|------|
| `self-directed` | 直接阅读代码，独立弄清楚。向 Claude 提出具体问题。 |
| `guided` | 要求 Claude 解释相关部分。偏好引导式理解。 |
| `documentation-first` | 入坑前先阅读官方文档和教程。引用文档。 |
| `example-driven` | 想要可运行的示例来修改和学习。模式匹配学习者。 |

**信号模式：**

1. **学习启动方式** — 开发者是从读代码、请求解释、请求文档还是请求示例开始？
2. **引用外部来源** — 提到文档、教程、Stack Overflow、博客文章表明 documentation-first
3. **示例请求** — "show me an example"、"can you give me a sample?"、"let me see how this looks in practice"
4. **代码阅读指标** — "I looked at the implementation"、"I see that X calls Y"、"from reading the code..."
5. **解释请求 vs 代码请求比率** — "explain X" 与 "show me X" 消息的比率

**检测启发式：**

1. 如果开发者引用直接阅读代码，且提出具体目标问题，且展示独立调查 → `self-directed`
2. 如果开发者请求 Claude 解释概念，且请求讲解，且偏好 Claude 介导的理解 → `guided`
3. 如果开发者引用文档，且请求文档链接，且提到阅读教程或官方指南 → `documentation-first`
4. 如果开发者请求示例，且修改提供的示例，且通过模式匹配学习 → `example-driven`

**置信度评分：**

- **HIGH：** 10+ 次学习交互显示一致偏好，在 2+ 个项目中相同
- **MEDIUM：** 5-9 次学习交互，或仅在 1 个项目内一致
- **LOW：** < 5 次学习交互，或偏好随主题熟悉度变化
- **UNSCORED：** 0 条学习相关信号消息

**示例引文：**

- **self-directed：** "I read through the middleware code. The issue is that the token check happens after the rate limiter. Should those be swapped?"
- **guided：** "Can you walk me through how the auth flow works in this codebase? Start from the login request."
- **documentation-first：** "I read the Prisma docs on relations. Can you help me apply the many-to-many pattern from their guide to our schema?"
- **example-driven：** "Show me a working example of a protected API route with JWT validation. I'll adapt it for our endpoints."

**上下文相关模式：**

学习风格常随领域专业度变化。开发者在熟悉领域可能是 self-directed，但在新领域是 guided 或 example-driven。如检测到拆分，报告："context-dependent: self-directed for TypeScript/Node, example-driven for Rust/systems programming。"

---

## 证据整理

### 证据格式

对每个证据条目使用组合格式：

**信号：** [模式解读 — 引文展示的内容] / **示例：** "[修剪后的引文, 约 100 字符]" -- project: [项目名称]

### 证据目标

- **每个维度 3 条证据引文**（8 个维度共 24 条）
- 选择最能说明评分模式的引文
- 优先选择来自不同项目的引文以展示跨项目一致性
- 当少于 3 条相关引文时，包含可用的并注明证据数量

### 引文截断

- 将引文修剪到行为信号 — 展示模式的部分
- 目标约每条引文 100 字符
- 保留有意义的片段，而非完整消息
- 如果信号在长消息中间，用 "..." 表示截断
- 绝不在 50 字符能捕获信号时包含 500 字符的完整消息

### 项目归属

- 每条证据引文必须包含项目名称
- 项目归属启用验证并展示跨项目模式
- 格式：`-- project: [name]`

### 敏感内容排除（第一层）

profiler agent 绝不能选择包含以下任何模式的引文：

- `sk-`（API 密钥前缀）
- `Bearer `（认证令牌）
- `password`（凭证）
- `secret`（密钥）
- `token`（当用作凭证值时，非概念讨论）
- `api_key` 或 `API_KEY`（API 密钥引用）
- 包含用户名的完整绝对文件路径（例如 `/Users/john/...`、`/home/john/...`）

**当发现并排除敏感内容时**，在分析输出中作为元数据报告：

```json
{
  "sensitive_excluded": [
    { "type": "api_key_pattern", "count": 2 },
    { "type": "file_path_with_username", "count": 1 }
  ]
}
```

此元数据支持纵深防御审计。第二层（write-profile 步骤中的正则过滤器）提供第二次过滤，但 profiler 仍应避免选择敏感引文。

### 自然语言优先级

将自然语言消息的权重高于：
- 粘贴的日志输出（通过时间戳、重复格式字符串、`[DEBUG]`、`[INFO]`、`[ERROR]` 检测）
- Session 上下文转储（以"This session is being continued from a previous conversation"开头的消息）
- 大段代码粘贴（> 80% 内容在代码围栏内的消息）

这些消息类型是真实的但携带较少行为信号。在选择证据引文时降低其优先级。

---

## 近期加权

### 指南

近期 session（最近 30 天）的权重应约为较旧 session 的 3 倍。

### 原理

开发者风格会演变。六个月前简短的开发者现在可能提供详细的结构化上下文。近期行为更准确地反映当前工作方式。

### 应用

1. 在置信度评分计数信号时，近期信号计为 3 倍（例如 4 条近期信号 = 12 条加权信号）
2. 在选择证据引文时，当两者都展示相同模式时优先选择近期引文
3. 当近期和较旧 session 的模式冲突时，近期模式优先用于评分，但注明演变："recently shifted from terse-direct to conversational"
4. 30 天窗口是相对于分析日期的，不是固定日期

### 边界情况

- 如果所有 session 都超过 30 天，不应用加权（所有 session 同样陈旧）
- 如果所有 session 都在最近 30 天内，不应用加权（所有 session 同样近期）
- 3x 权重是指南，不是硬性乘数 — 当加权计数改变置信度阈值时运用判断

---

## 稀疏数据处理

### 消息阈值

| 总真实消息数 | 模式 | 行为 |
|-------------|------|------|
| > 50 | `full` | 跨所有 8 个维度的完整分析。问卷可选（用户可选择补充）。 |
| 20-50 | `hybrid` | 分析可用消息。为每个维度评分并给出置信度。用问卷补充 LOW/UNSCORED 维度。 |
| < 20 | `insufficient` | 所有维度评分 LOW 或 UNSCORED。建议问卷作为主要画像来源。注明："session 数据不足以进行行为分析。" |

### 处理数据不足的维度

当特定维度数据不足时（即使总消息超过阈值）：

- 置信度设为 `UNSCORED`
- 摘要设为："数据不足 — 此维度未检测到明确信号。"
- claude_instruction 设为中性回退："未检测到强烈偏好。当此维度相关时询问开发者。"
- evidence_quotes 设为空数组 `[]`
- evidence_count 设为 `0`

### 问卷补充

当在 `hybrid` 模式下操作时，问卷填补 session 分析产生 LOW 或 UNSCORED 置信度的维度。问卷派生的评分使用：
- **MEDIUM** 置信度用于强烈、明确的选择
- **LOW** 置信度用于"视情况而定"或模糊的选择

如果 session 分析和问卷在某个维度一致，置信度可以提升（例如 session LOW + 问卷 MEDIUM 一致 = MEDIUM）。

---

## 输出 Schema

profiler agent 必须返回符合此确切 schema 的 JSON，包裹在 `<analysis>` 标签中。

```json
{
  "profile_version": "1.0",
  "analyzed_at": "ISO-8601 时间戳",
  "data_source": "session_analysis",
  "projects_analyzed": ["project-name-1", "project-name-2"],
  "messages_analyzed": 0,
  "message_threshold": "full|hybrid|insufficient",
  "sensitive_excluded": [
    { "type": "string", "count": 0 }
  ],
  "dimensions": {
    "communication_style": {
      "rating": "terse-direct|conversational|detailed-structured|mixed",
      "confidence": "HIGH|MEDIUM|LOW|UNSCORED",
      "evidence_count": 0,
      "cross_project_consistent": true,
      "evidence_quotes": [
        {
          "signal": "描述引文展示内容的模式解读",
          "quote": "修剪后的引文，约 100 字符",
          "project": "project-name"
        }
      ],
      "summary": "一到两句话描述观察到的模式",
      "claude_instruction": "对 Claude 的命令式指令：'Match structured communication style' 而非 'You tend to provide structured context'"
    },
    "decision_speed": {
      "rating": "fast-intuitive|deliberate-informed|research-first|delegator",
      "confidence": "HIGH|MEDIUM|LOW|UNSCORED",
      "evidence_count": 0,
      "cross_project_consistent": true,
      "evidence_quotes": [],
      "summary": "string",
      "claude_instruction": "string"
    },
    "explanation_depth": {
      "rating": "code-only|concise|detailed|educational",
      "confidence": "HIGH|MEDIUM|LOW|UNSCORED",
      "evidence_count": 0,
      "cross_project_consistent": true,
      "evidence_quotes": [],
      "summary": "string",
      "claude_instruction": "string"
    },
    "debugging_approach": {
      "rating": "fix-first|diagnostic|hypothesis-driven|collaborative",
      "confidence": "HIGH|MEDIUM|LOW|UNSCORED",
      "evidence_count": 0,
      "cross_project_consistent": true,
      "evidence_quotes": [],
      "summary": "string",
      "claude_instruction": "string"
    },
    "ux_philosophy": {
      "rating": "function-first|pragmatic|design-conscious|backend-focused",
      "confidence": "HIGH|MEDIUM|LOW|UNSCORED",
      "evidence_count": 0,
      "cross_project_consistent": true,
      "evidence_quotes": [],
      "summary": "string",
      "claude_instruction": "string"
    },
    "vendor_philosophy": {
      "rating": "pragmatic-fast|conservative|thorough-evaluator|opinionated",
      "confidence": "HIGH|MEDIUM|LOW|UNSCORED",
      "evidence_count": 0,
      "cross_project_consistent": true,
      "evidence_quotes": [],
      "summary": "string",
      "claude_instruction": "string"
    },
    "frustration_triggers": {
      "rating": "scope-creep|instruction-adherence|verbosity|regression",
      "confidence": "HIGH|MEDIUM|LOW|UNSCORED",
      "evidence_count": 0,
      "cross_project_consistent": true,
      "evidence_quotes": [],
      "summary": "string",
      "claude_instruction": "string"
    },
    "learning_style": {
      "rating": "self-directed|guided|documentation-first|example-driven",
      "confidence": "HIGH|MEDIUM|LOW|UNSCORED",
      "evidence_count": 0,
      "cross_project_consistent": true,
      "evidence_quotes": [],
      "summary": "string",
      "claude_instruction": "string"
    }
  }
}
```

### Schema 说明

- **`profile_version`**：始终为 `"1.0"`（此 schema 版本）
- **`analyzed_at`**：执行分析时的 ISO-8601 时间戳
- **`data_source`**：`"session_analysis"` 表示基于 session 的画像，`"questionnaire"` 表示仅问卷，`"hybrid"` 表示组合
- **`projects_analyzed`**：贡献消息的项目名称列表
- **`messages_analyzed`**：处理的真实用户消息总数
- **`message_threshold`**：触发的阈值模式（`full`、`hybrid`、`insufficient`）
- **`sensitive_excluded`**：被排除的敏感内容类型及数量数组（如无则为空数组）
- **`claude_instruction`**：必须以对 Claude 的命令式形式书写。此字段是画像变得可执行的方式。
  - 好的："Provide structured responses with headers and numbered lists to match this developer's communication style."
  - 坏的："You tend to like structured responses."
  - 好的："Ask before making changes beyond the stated request -- this developer values bounded execution."
  - 坏的："The developer gets frustrated when you do extra work."

---

## 跨项目一致性

### 评估

对每个维度，评估观察到的模式在分析的项目中是否一致：

- **`cross_project_consistent: true`** — 无论分析哪个项目，评分都适用。来自 2+ 个项目的证据显示相同模式。
- **`cross_project_consistent: false`** — 模式随项目变化。在摘要中包含上下文相关说明。

### 报告拆分

当 `cross_project_consistent` 为 false 时，摘要必须描述拆分：

- "Context-dependent: terse-direct for CLI/backend projects (gsd-tools, api-server), detailed-structured for frontend projects (dashboard, landing-page)。"
- "Context-dependent: fast-intuitive for familiar tech (React, Node), research-first for new domains (Rust, ML)。"

评分字段应反映**主导**模式（最多证据）。摘要描述细微差别。

### Phase 3 解决

上下文相关拆分在 Phase 3 编排期间解决。编排器向开发者展示拆分并询问哪种模式代表他们的一般偏好。在解决前，Claude 使用主导模式并知晓上下文相关变化。

---

*参考文档版本：1.0*
*维度数：8*
*Schema：profile_version 1.0*
