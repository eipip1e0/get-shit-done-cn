# Phase Prompt 模板

> **注意：** Planning 方法论在 `agents/gsd-planner.md` 中。
> 此模板定义 agent 生成的 PLAN.md 输出格式。

用于 `.planning/phases/XX-name/{phase}-{plan}-PLAN.md` 的模板 — 为并行执行优化的可执行 phase plans。

**命名：** 使用 `{phase}-{plan}-PLAN.md` 格式（例如，Phase 1、Plan 2 的 `01-02-PLAN.md`）

---

## 文件模板

```markdown
---
phase: XX-name
plan: NN
type: execute
wave: N                     # 执行 wave（1, 2, 3...）。在 plan 时预先计算。
depends_on: []              # 此 plan 依赖的 Plan IDs（例如 ["01-01"]）。
files_modified: []          # 此 plan 修改的文件。
autonomous: true            # 如果 plan 有需要用户交互的 checkpoint 则为 false
requirements: []            # 必需 — 此 plan 处理的 ROADMAP 中的 Requirement IDs。不能为空。
user_setup: []              # Claude 无法自动化的人工必需设置（见下文）

# 目标逆向验证（在 planning 期间派生，执行后验证）
must_haves:
  truths: []                # 目标达成必须为真的可观察行为
  artifacts: []             # 必须存在且有真实实现的文件
  key_links: []             # artifacts 之间的关键连接
---

<objective>
[此 plan 完成什么]

目的：[这对项目为何重要]
输出：[将创建什么产物]
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
[如果 plan 包含 checkpoint tasks（type="checkpoint:*"），添加：]
@~/.claude/get-shit-done/references/checkpoints.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md

# 仅在真正需要时引用先前 plan 的 SUMMARY：
# - 此 plan 使用来自先前 plan 的 types/exports
# - 先前 plan 做了影响此 plan 的决策
# 不要反射性地串联：Plan 02 引用 01，Plan 03 引用 02...

[相关源文件：]
@src/path/to/relevant.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: [动作导向的名称]</name>
  <files>path/to/file.ext, another/file.ext</files>
  <read_first>path/to/reference.ext, path/to/source-of-truth.ext</read_first>
  <action>[具体实现 — 做什么、如何做、避免什么以及为什么。包含具体值：确切标识符、参数、预期输出、文件路径、命令参数。绝不说 "将 X 与 Y 对齐" 而不指定确切目标状态。]</action>
  <verify>[证明其有效的命令或检查]</verify>
  <acceptance_criteria>
    - [Grep 可验证条件：「file.ext 包含 'exact string'」]
    - [可测量条件：「output.ext 使用 'expected-value'，而非 'wrong-value'」]
  </acceptance_criteria>
  <done>[可测量的验收标准]</done>
</task>

<task type="auto">
  <name>Task 2: [动作导向的名称]</name>
  <files>path/to/file.ext</files>
  <read_first>path/to/reference.ext</read_first>
  <action>[包含具体值的实现]</action>
  <verify>[命令或检查]</verify>
  <acceptance_criteria>
    - [Grep 可验证条件]
  </acceptance_criteria>
  <done>[验收标准]</done>
</task>

<!-- checkpoint task 示例和模式见 @~/.claude/get-shit-done/references/checkpoints.md -->

<task type="checkpoint:decision" gate="blocking">
  <decision>[需要决定什么]</decision>
  <context>[此决策为何重要]</context>
  <options>
    <option id="option-a"><name>[名称]</name><pros>[优点]</pros><cons>[权衡]</cons></option>
    <option id="option-b"><name>[名称]</name><pros>[优点]</pros><cons>[权衡]</cons></option>
  </options>
  <resume-signal>选择：option-a 或 option-b</resume-signal>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>[Claude 构建了什么] - 服务器运行在 [URL]</what-built>
  <how-to-verify>访问 [URL] 并验证：[仅视觉检查，无 CLI 命令]</how-to-verify>
  <resume-signal>输入 "approved" 或描述问题</resume-signal>
</task>

</tasks>

<verification>
声明 plan 完成前：
- [ ] [具体测试命令]
- [ ] [构建/类型检查通过]
- [ ] [行为验证]
</verification>

<success_criteria>

- 所有 tasks 完成
- 所有验证检查通过
- 未引入错误或警告
- [plan 特定标准]
  </success_criteria>

<output>
完成后，创建 `.planning/phases/XX-name/{phase}-{plan}-SUMMARY.md`
</output>
```

---

## Frontmatter 字段

| 字段 | 必需 | 目的 |
|------|------|------|
| `phase` | 是 | Phase 标识符（例如 `01-foundation`） |
| `plan` | 是 | Phase 内的 Plan 编号（例如 `01`、`02`） |
| `type` | 是 | 标准 plan 为 `execute`，TDD plan 为 `tdd` |
| `wave` | 是 | 执行 wave 编号（1, 2, 3...）。在 plan 时预先计算。 |
| `depends_on` | 是 | 此 plan 依赖的 plan IDs 数组。 |
| `files_modified` | 是 | 此 plan 涉及的文件。 |
| `autonomous` | 是 | 无 checkpoint 为 `true`，有 checkpoint 为 `false` |
| `requirements` | 是 | **必须**列出 ROADMAP 中的 requirement IDs。每个 roadmap requirement 必须出现在至少一个 plan 中。 |
| `user_setup` | 否 | 人工必需设置项数组（外部服务） |
| `must_haves` | 是 | 目标逆向验证标准（见下文） |

**Wave 是预先计算的：** Wave 编号在 `/gsd:plan-phase` 期间分配。Execute-phase 直接从 frontmatter 读取 `wave` 并按 wave 编号分组 plans。运行时不需要依赖分析。

**Must-haves 启用验证：** `must_haves` 字段将目标逆向需求从 planning 传递到执行。所有 plans 完成后，execute-phase 生成一个验证 subagent，对照实际 codebase 检查这些标准。

---

## 并行 vs 串行

<parallel_examples>

**Wave 1 候选（并行）：**

```yaml
# Plan 01 - 用户功能
wave: 1
depends_on: []
files_modified: [src/models/user.ts, src/api/users.ts]
autonomous: true

# Plan 02 - 产品功能（与 Plan 01 无重叠）
wave: 1
depends_on: []
files_modified: [src/models/product.ts, src/api/products.ts]
autonomous: true

# Plan 03 - 订单功能（无重叠）
wave: 1
depends_on: []
files_modified: [src/models/order.ts, src/api/orders.ts]
autonomous: true
```

三个并行运行（Wave 1）— 无依赖，无文件冲突。

**串行（真正依赖）：**

```yaml
# Plan 01 - Auth 基础
wave: 1
depends_on: []
files_modified: [src/lib/auth.ts, src/middleware/auth.ts]
autonomous: true

# Plan 02 - 受保护功能（需要 auth）
wave: 2
depends_on: ["01"]
files_modified: [src/features/dashboard.ts]
autonomous: true
```

Wave 2 中的 Plan 02 等待 Wave 1 中的 Plan 01 — 对 auth types/middleware 的真正依赖。

**Checkpoint plan：**

```yaml
# Plan 03 - 带验证的 UI
wave: 3
depends_on: ["01", "02"]
files_modified: [src/components/Dashboard.tsx]
autonomous: false  # 有 checkpoint:human-verify
```

Wave 3 在 Wave 1 和 2 之后运行。在 checkpoint 暂停，orchestrator 展示给用户，批准后恢复。

</parallel_examples>

---

## Context 部分

**并行感知的 context：**

```markdown
<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md

# 仅在真正需要时包含 SUMMARY 引用：
# - 此 plan 从先前 plan 导入 types
# - 先前 plan 做了影响此 plan 的决策
# - 先前 plan 的输出是此 plan 的输入
#
# 独立 plan 不需要先前 SUMMARY 引用。
# 不要反射性地串联：02 引用 01，03 引用 02...

@src/relevant/source.ts
</context>
```

**不好的模式（创建虚假依赖）：**
```markdown
<context>
@.planning/phases/03-features/03-01-SUMMARY.md  # 仅仅因为更早
@.planning/phases/03-features/03-02-SUMMARY.md  # 反射性串联
</context>
```

---

## 范围指导

**Plan 规模：**

- 每个 plan 2-3 个 tasks
- 最大约 50% 上下文使用量
- 复杂 phases：多个聚焦的 plans，而非一个大 plan

**何时拆分：**

- 不同子系统（auth vs API vs UI）
- >3 个 tasks
- 上下文溢出风险
- TDD 候选 — 单独的 plans

**优先纵向切片：**

```
优先：Plan 01 = 用户（model + API + UI）
       Plan 02 = 产品（model + API + UI）

避免：Plan 01 = 所有 models
       Plan 02 = 所有 APIs
       Plan 03 = 所有 UIs
```

---

## TDD Plans

TDD 功能获得 `type: tdd` 的专用 plans。

**启发式方法：** 在写 `fn` 之前能写 `expect(fn(input)).toBe(output)` 吗？
→ 能：创建 TDD plan
→ 不能：标准 plan 中的标准 task

TDD plan 结构见 `~/.claude/get-shit-done/references/tdd.md`。

---

## Task 类型

| 类型 | 用途 | 自主性 |
|------|------|--------|
| `auto` | Claude 可以独立完成的一切 | 完全自主 |
| `checkpoint:human-verify` | 视觉/功能验证 | 暂停，返回 orchestrator |
| `checkpoint:decision` | 实现选择 | 暂停，返回 orchestrator |
| `checkpoint:human-action` | 真正不可避免的手动步骤（罕见） | 暂停，返回 orchestrator |

**并行执行中的 checkpoint 行为：**
- Plan 运行到 checkpoint
- Agent 带着 checkpoint 详情 + agent_id 返回
- Orchestrator 展示给用户
- 用户回复
- Orchestrator 用 `resume: agent_id` 恢复 agent

---

## 示例

**自主并行 plan：**

```markdown
---
phase: 03-features
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: [src/features/user/model.ts, src/features/user/api.ts, src/features/user/UserList.tsx]
autonomous: true
---

<objective>
实现完整的用户功能作为纵向切片。

目的：可与其他功能并行运行的自包含用户管理。
输出：用户 model、API endpoints 和 UI 组件。
</objective>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
</context>

<tasks>
<task type="auto">
  <name>Task 1: 创建 User model</name>
  <files>src/features/user/model.ts</files>
  <action>定义 User 类型，包含 id、email、name、createdAt。导出 TypeScript interface。</action>
  <verify>tsc --noEmit 通过</verify>
  <done>User 类型已导出并可用</done>
</task>

<task type="auto">
  <name>Task 2: 创建 User API endpoints</name>
  <files>src/features/user/api.ts</files>
  <action>GET /users（列表）、GET /users/:id（单个）、POST /users（创建）。使用 model 中的 User 类型。</action>
  <verify>所有 endpoints 的 fetch 测试通过</verify>
  <done>所有 CRUD 操作正常工作</done>
</task>
</tasks>

<verification>
- [ ] npm run build 成功
- [ ] API endpoints 正确响应
</verification>

<success_criteria>
- 所有 tasks 完成
- 用户功能端到端工作
</success_criteria>

<output>
完成后，创建 `.planning/phases/03-features/03-01-SUMMARY.md`
</output>
```

**带 checkpoint 的 plan（非自主）：**

```markdown
---
phase: 03-features
plan: 03
type: execute
wave: 2
depends_on: ["03-01", "03-02"]
files_modified: [src/components/Dashboard.tsx]
autonomous: false
---

<objective>
构建带视觉验证的 Dashboard。

目的：将用户和产品功能集成到统一视图。
输出：可工作的 Dashboard 组件。
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
@~/.claude/get-shit-done/references/checkpoints.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/phases/03-features/03-01-SUMMARY.md
@.planning/phases/03-features/03-02-SUMMARY.md
</context>

<tasks>
<task type="auto">
  <name>Task 1: 构建 Dashboard 布局</name>
  <files>src/components/Dashboard.tsx</files>
  <action>创建带 UserList 和 ProductList 组件的响应式网格。使用 Tailwind 进行样式化。</action>
  <verify>npm run build 成功</verify>
  <done>Dashboard 渲染无错误</done>
</task>

<!-- Checkpoint 模式：Claude 启动服务器，用户访问 URL。完整模式见 checkpoints.md。 -->
<task type="auto">
  <name>启动开发服务器</name>
  <action>后台运行 `npm run dev`，等待就绪</action>
  <verify>fetch http://localhost:3000 返回 200</verify>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>Dashboard - 服务器在 http://localhost:3000</what-built>
  <how-to-verify>访问 localhost:3000/dashboard。检查：桌面网格、移动端堆叠、无滚动问题。</how-to-verify>
  <resume-signal>输入 "approved" 或描述问题</resume-signal>
</task>
</tasks>

<verification>
- [ ] npm run build 成功
- [ ] 视觉验证通过
</verification>

<success_criteria>
- 所有 tasks 完成
- 用户批准视觉布局
</success_criteria>

<output>
完成后，创建 `.planning/phases/03-features/03-03-SUMMARY.md`
</output>
```

---

## 反模式

**不好：反射性依赖串联**
```yaml
depends_on: ["03-01"]  # 仅仅因为 01 在 02 之前
```

**不好：水平层级分组**
```
Plan 01：所有 models
Plan 02：所有 APIs（依赖 01）
Plan 03：所有 UIs（依赖 02）
```

**不好：缺少自主性标志**
```yaml
# 有 checkpoint 但无 autonomous: false
depends_on: []
files_modified: [...]
# autonomous: ???  <- 缺失！
```

**不好：模糊的 tasks**
```xml
<task type="auto">
  <name>设置认证</name>
  <action>向应用添加 auth</action>
</task>
```

**不好：缺少 read_first（executor 修改了未读取的文件）**
```xml
<task type="auto">
  <name>更新数据库配置</name>
  <files>src/config/database.ts</files>
  <!-- 没有 read_first！Executor 不知道当前状态或规范 -->
  <action>更新数据库配置以匹配生产设置</action>
</task>
```

**不好：模糊的验收标准（不可验证）**
```xml
<acceptance_criteria>
  - 配置已正确设置
  - 数据库连接正常工作
</acceptance_criteria>
```

**好：具体、带 read_first + 可验证标准**
```xml
<task type="auto">
  <name>更新数据库配置以支持连接池</name>
  <files>src/config/database.ts</files>
  <read_first>src/config/database.ts, .env.example, docker-compose.yml</read_first>
  <action>添加池配置：min=2, max=20, idleTimeoutMs=30000。添加 SSL 配置：当 NODE_ENV=production 时 rejectUnauthorized=true。添加 .env.example 条目：DATABASE_POOL_MAX=20。</action>
  <acceptance_criteria>
    - database.ts 包含 "max: 20" 和 "idleTimeoutMillis: 30000"
    - database.ts 包含基于 NODE_ENV 的 SSL 条件
    - .env.example 包含 DATABASE_POOL_MAX
  </acceptance_criteria>
</task>
```

---

## 指南

- 始终使用 XML 结构供 Claude 解析
- 每个 plan 包含 `wave`、`depends_on`、`files_modified`、`autonomous`
- 优先纵向切片而非水平层
- 仅在真正需要时引用先前的 SUMMARY
- 在同一 plan 中将 checkpoints 与相关的 auto tasks 分组
- 每个 plan 2-3 个 tasks，最多约 50% 上下文

---

## User Setup（外部服务）

当 plan 引入需要人工配置的外部服务时，在 frontmatter 中声明：

```yaml
user_setup:
  - service: stripe
    why: "支付处理需要 API 密钥"
    env_vars:
      - name: STRIPE_SECRET_KEY
        source: "Stripe Dashboard → Developers → API keys → Secret key"
      - name: STRIPE_WEBHOOK_SECRET
        source: "Stripe Dashboard → Developers → Webhooks → Signing secret"
    dashboard_config:
      - task: "创建 webhook endpoint"
        location: "Stripe Dashboard → Developers → Webhooks → Add endpoint"
        details: "URL: https://[your-domain]/api/webhooks/stripe"
    local_dev:
      - "stripe listen --forward-to localhost:3000/api/webhooks/stripe"
```

**自动化优先规则：** `user_setup` 仅包含 Claude 字面无法完成的内容：
- 账户创建（需要人工注册）
- 密钥获取（需要 dashboard 访问权限）
- Dashboard 配置（需要人工在浏览器中操作）

**不包含：** 包安装、代码变更、文件创建、Claude 可运行的 CLI 命令。

**结果：** Execute-plan 生成包含用户清单的 `{phase}-USER-SETUP.md`。

完整 schema 和示例见 `~/.claude/get-shit-done/templates/user-setup.md`

---

## Must-Haves（目标逆向验证）

`must_haves` 字段定义 phase 目标达成必须为真的条件。在 planning 期间派生，执行后验证。

**结构：**

```yaml
must_haves:
  truths:
    - "用户可以看到现有消息"
    - "用户可以发送消息"
    - "消息跨刷新持久化"
  artifacts:
    - path: "src/components/Chat.tsx"
      provides: "消息列表渲染"
      min_lines: 30
    - path: "src/app/api/chat/route.ts"
      provides: "消息 CRUD 操作"
      exports: ["GET", "POST"]
    - path: "prisma/schema.prisma"
      provides: "Message model"
      contains: "model Message"
  key_links:
    - from: "src/components/Chat.tsx"
      to: "/api/chat"
      via: "fetch in useEffect"
      pattern: "fetch.*api/chat"
    - from: "src/app/api/chat/route.ts"
      to: "prisma.message"
      via: "database query"
      pattern: "prisma\\.message\\.(find|create)"
```

**字段描述：**

| 字段 | 目的 |
|------|------|
| `truths` | 用户视角的可观察行为。每个必须可测试。 |
| `artifacts` | 必须存在且有真实实现的文件。 |
| `artifacts[].path` | 相对于项目根目录的文件路径。 |
| `artifacts[].provides` | 此 artifact 提供什么。 |
| `artifacts[].min_lines` | 可选。被视为实质性内容的最小行数。 |
| `artifacts[].exports` | 可选。要验证的预期导出。 |
| `artifacts[].contains` | 可选。文件中必须存在的模式。 |
| `key_links` | artifacts 之间的关键连接。 |
| `key_links[].from` | 源 artifact。 |
| `key_links[].to` | 目标 artifact 或 endpoint。 |
| `key_links[].via` | 如何连接（描述）。 |
| `key_links[].pattern` | 可选。验证连接存在的正则表达式。 |

**为什么重要：**

Task 完成不等于目标达成。task "创建聊天组件" 可以通过创建占位符来完成。`must_haves` 字段捕获实际必须工作的内容，使验证能在问题扩大之前发现差距。

**验证流程：**

1. Plan-phase 从 phase 目标派生 must_haves（目标逆向）
2. Must-haves 写入 PLAN.md frontmatter
3. Execute-phase 运行所有 plans
4. Verification subagent 对照 codebase 检查 must-haves
5. 发现差距 → 创建修复 plans → 执行 → 重新验证
6. 所有 must-haves 通过 → phase 完成

验证逻辑见 `~/.claude/get-shit-done/workflows/verify-phase.md`。
