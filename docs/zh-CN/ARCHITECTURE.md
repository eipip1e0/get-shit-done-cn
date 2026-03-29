# GSD 架构

> 面向贡献者和高级用户的系统架构。面向用户的文档请参阅 [功能参考](FEATURES.md) 或 [用户指南](USER-GUIDE.md)。

---

## 目录

- [系统概述](#系统概述)
- [设计原则](#设计原则)
- [组件架构](#组件架构)
- [Agent 模型](#agent-模型)
- [数据流](#数据流)
- [文件系统布局](#文件系统布局)
- [安装器架构](#安装器架构)
- [Hook 系统](#hook-系统)
- [CLI 工具层](#cli-工具层)
- [运行时抽象](#运行时抽象)

---

## 系统概述

GSD 是一个 **meta-prompting 框架**，位于用户和 AI 编码 agent（Claude Code、Gemini CLI、OpenCode、Codex、Copilot、Antigravity）之间。它提供：

1. **Context engineering** —— 结构化工件，为 AI 提供每个任务所需的一切
2. **多 agent 编排** —— 轻量级 orchestrator 生成具有全新 context window 的专业 agent
3. **Spec-driven 开发** —— 需求 → 研究 → 计划 → 执行 → 验证的流水线
4. **状态管理** —— 跨会话和 context 重置的持久化项目记忆

```
┌──────────────────────────────────────────────────────┐
│                      用户                             │
│            /gsd:command [args]                        │
└─────────────────────┬────────────────────────────────┘
                      │
┌─────────────────────▼────────────────────────────────┐
│              命令层                                    │
│   commands/gsd/*.md — 基于 prompt 的命令文件           │
│   (Claude Code 自定义命令 / Codex skills)             │
└─────────────────────┬────────────────────────────────┘
                      │
┌─────────────────────▼────────────────────────────────┐
│              Workflow 层                              │
│   get-shit-done/workflows/*.md — 编排逻辑            │
│   (读取 reference，生成 agent，管理状态)              │
└──────┬──────────────┬─────────────────┬──────────────┘
       │              │                 │
┌──────▼──────┐ ┌─────▼─────┐ ┌────────▼───────┐
│  AGENT      │ │  AGENT    │ │  AGENT         │
│  (全新      │ │  (全新    │ │  (全新         │
│  context)   │ │  context) │ │  context)      │
└──────┬──────┘ └─────┬─────┘ └────────┬───────┘
       │              │                 │
┌──────▼──────────────▼─────────────────▼──────────────┐
│              CLI 工具层                                │
│   get-shit-done/bin/gsd-tools.cjs                     │
│   (状态、配置、phase、roadmap、验证、模板)            │
└──────────────────────┬───────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────┐
│              文件系统 (.planning/)                     │
│   PROJECT.md | REQUIREMENTS.md | ROADMAP.md          │
│   STATE.md | config.json | phases/ | research/       │
└──────────────────────────────────────────────────────┘
```

---

## 设计原则

### 1. 每个 Agent 使用全新 Context

由 orchestrator 生成的每个 agent 都获得一个干净的 context window（最多 200K tokens）。这消除了 context rot —— 即 AI 用累积的对话填充其 context window 后出现的质量下降。

### 2. 轻量级 Orchestrator

Workflow 文件（`get-shit-done/workflows/*.md`）从不进行繁重的工作。它们：
- 通过 `gsd-tools.cjs init <workflow>` 加载上下文
- 使用聚焦的 prompt 生成专业 agent
- 收集结果并路由到下一步
- 在步骤之间更新状态

### 3. 基于文件的状态

所有状态以人类可读的 Markdown 和 JSON 格式存储在 `.planning/` 中。没有数据库、没有服务器、没有外部依赖。这意味着：
- 状态在 context 重置（`/clear`）后仍然存在
- 状态可被人类和 agent 检查
- 状态可提交到 git 以供团队可见

### 4. 缺省 = 启用

Workflow 功能开关遵循 **缺省 = 启用** 模式。如果 `config.json` 中缺少某个键，则默认为 `true`。用户显式禁用功能；他们不需要启用默认值。

### 5. 纵深防御

多层防护防止常见故障模式：
- 计划在执行前经过验证（plan-checker agent）
- 执行为每个任务产生原子 commit
- 执行后验证检查 phase 目标是否达成
- UAT 提供人工验证作为最终关卡

---

## 组件架构

### 命令（`commands/gsd/*.md`）

面向用户的入口点。每个文件包含 YAML frontmatter（name、description、allowed-tools）和一个引导 workflow 的 prompt 主体。命令安装为：
- **Claude Code：** 自定义斜杠命令（`/gsd:command-name`）
- **OpenCode：** 斜杠命令（`/gsd-command-name`）
- **Codex：** Skills（`$gsd-command-name`）
- **Copilot：** 斜杠命令（`/gsd:command-name`）
- **Antigravity：** Skills

**总命令数：** 44

### Workflows（`get-shit-done/workflows/*.md`）

命令引用的编排逻辑。包含分步流程，包括：
- 通过 `gsd-tools.cjs init` 加载上下文
- 含模型解析的 agent 生成指令
- Gate/checkpoint 定义
- 状态更新模式
- 错误处理和恢复

**总 workflow 数：** 46

### Agents（`agents/*.md`）

专业 agent 定义，frontmatter 指定：
- `name` —— Agent 标识符
- `description` —— 角色和目的
- `tools` —— 允许的工具访问（Read、Write、Edit、Bash、Grep、Glob、WebSearch 等）
- `color` —— 终端输出颜色，用于视觉区分

**总 agent 数：** 16

### References（`get-shit-done/references/*.md`）

Workflow 和 agent 通过 `@-reference` 引用的共享知识文档：
- `checkpoints.md` —— Checkpoint 类型定义和交互模式
- `model-profiles.md` —— 每个 agent 的模型 tier 分配
- `verification-patterns.md` —— 如何验证不同类型的工件
- `planning-config.md` —— 完整的配置 schema 和行为
- `git-integration.md` —— Git commit、分支和历史模式
- `questioning.md` —— 项目初始化的 dream extraction 哲学
- `tdd.md` —— 测试驱动开发集成模式
- `ui-brand.md` —— 视觉输出格式化模式

### Templates（`get-shit-done/templates/`）

所有规划工件的 Markdown 模板。由 `gsd-tools.cjs template fill` 和 `scaffold` 命令使用，创建预结构化文件：
- `project.md`、`requirements.md`、`roadmap.md`、`state.md` —— 核心项目文件
- `phase-prompt.md` —— Phase 执行 prompt 模板
- `summary.md`（+ `summary-minimal.md`、`summary-standard.md`、`summary-complex.md`）—— 粒度感知的摘要模板
- `DEBUG.md` —— Debug 会话跟踪模板
- `UI-SPEC.md`、`UAT.md`、`VALIDATION.md` —— 专业验证模板
- `discussion-log.md` —— 讨论审计线索模板
- `codebase/` —— Brownfield 映射模板（stack、architecture、conventions、concerns、structure、testing、integrations）
- `research-project/` —— 研究输出模板（SUMMARY、STACK、FEATURES、ARCHITECTURE、PITFALLS）

### Hooks（`hooks/`）

与宿主 AI agent 集成的运行时 hooks：

| Hook | 事件 | 目的 |
|------|------|------|
| `gsd-statusline.js` | `statusLine` | 显示模型、任务、目录和上下文使用条 |
| `gsd-context-monitor.js` | `PostToolUse` / `AfterTool` | 在剩余 35%/25% 时注入面向 agent 的上下文警告 |
| `gsd-check-update.js` | `SessionStart` | 后台检查新的 GSD 版本 |
| `gsd-prompt-guard.js` | `PreToolUse` | 扫描 `.planning/` 写入中的 prompt injection 模式（建议性） |
| `gsd-workflow-guard.js` | `PreToolUse` | 检测 GSD workflow 上下文之外的文件编辑（建议性，通过 `hooks.workflow_guard` 启用） |

### CLI 工具（`get-shit-done/bin/`）

Node.js CLI 工具（`gsd-tools.cjs`），包含 17 个领域模块：

| 模块 | 职责 |
|------|------|
| `core.cjs` | 错误处理、输出格式化、共享工具 |
| `state.cjs` | STATE.md 解析、更新、进度推进、指标 |
| `phase.cjs` | Phase 目录操作、十进制编号、计划索引 |
| `roadmap.cjs` | ROADMAP.md 解析、phase 提取、计划进度 |
| `config.cjs` | config.json 读写、section 初始化 |
| `verify.cjs` | 计划结构、phase 完整性、引用、commit 验证 |
| `template.cjs` | 模板选择和变量替换填充 |
| `frontmatter.cjs` | YAML frontmatter CRUD 操作 |
| `init.cjs` | 每种 workflow 类型的复合上下文加载 |
| `milestone.cjs` | Milestone 归档、需求标记 |
| `commands.cjs` | 杂项命令（slug、timestamp、todos、scaffolding、stats） |
| `model-profiles.cjs` | 模型 profile 解析表 |
| `security.cjs` | 路径遍历防护、prompt injection 检测、安全 JSON 解析、shell 参数验证 |
| `uat.cjs` | UAT 文件解析、验证债务跟踪、audit-uat 支持 |

---

## Agent 模型

### Orchestrator → Agent 模式

```
Orchestrator (workflow .md)
    │
    ├── 加载上下文：gsd-tools.cjs init <workflow> <phase>
    │   返回 JSON 含：项目信息、配置、状态、phase 详情
    │
    ├── 解析模型：gsd-tools.cjs resolve-model <agent-name>
    │   返回：opus | sonnet | haiku | inherit
    │
    ├── 生成 Agent（Task/SubAgent 调用）
    │   ├── Agent prompt（agents/*.md）
    │   ├── 上下文负载（init JSON）
    │   ├── 模型分配
    │   └── 工具权限
    │
    ├── 收集结果
    │
    └── 更新状态：gsd-tools.cjs state update/patch/advance-plan
```

### Agent 生成分类

| 分类 | Agents | 并行度 |
|------|--------|--------|
| **Researchers** | gsd-project-researcher, gsd-phase-researcher, gsd-ui-researcher, gsd-advisor-researcher | 4 个并行（stack、features、architecture、pitfalls）；advisor 在 discuss-phase 期间生成 |
| **Synthesizers** | gsd-research-synthesizer | 顺序（researcher 完成后） |
| **Planners** | gsd-planner, gsd-roadmapper | 顺序 |
| **Checkers** | gsd-plan-checker, gsd-integration-checker, gsd-ui-checker, gsd-nyquist-auditor | 顺序（验证循环，最多 3 次迭代） |
| **Executors** | gsd-executor | wave 内并行，wave 间顺序 |
| **Verifiers** | gsd-verifier | 顺序（所有 executor 完成后） |
| **Mappers** | gsd-codebase-mapper | 4 个并行（tech、arch、quality、concerns） |
| **Debuggers** | gsd-debugger | 顺序（交互式） |
| **Auditors** | gsd-ui-auditor | 顺序 |

### Wave 执行模型

在 `execute-phase` 期间，计划按依赖关系分组为 wave：

```
Wave 分析：
  Plan 01（无依赖）     ─┐
  Plan 02（无依赖）     ─┤── Wave 1（并行）
  Plan 03（依赖：01）   ─┤── Wave 2（等待 Wave 1）
  Plan 04（依赖：02）   ─┘
  Plan 05（依赖：03,04） ── Wave 3（等待 Wave 2）
```

每个 executor 获得：
- 全新的 200K context window
- 要执行的特定 PLAN.md
- 项目上下文（PROJECT.md、STATE.md）
- Phase 上下文（CONTEXT.md、RESEARCH.md 如可用）

#### 并行 Commit 安全

当同一 wave 内有多个 executor 运行时，两种机制防止冲突：

1. **`--no-verify` commits** —— 并行 agent 跳过 pre-commit hooks（可能导致构建锁竞争，例如 Rust 项目中的 cargo lock 冲突）。Orchestrator 在每个 wave 完成后运行一次 `git hook run pre-commit`。

2. **STATE.md 文件锁** —— 所有 `writeStateMd()` 调用使用基于 lockfile 的互斥锁（`STATE.md.lock` 带 `O_EXCL` 原子创建）。这防止了两个 agent 读取 STATE.md、修改不同字段，最后写入者覆盖另一方更改的读-修改-写竞态条件。包含过期锁检测（10 秒超时）和带抖动的自旋等待。

---

## 数据流

### 新项目流程

```
用户输入（想法描述）
    │
    ▼
提问（questioning.md 哲学）
    │
    ▼
4x 项目 Researcher（并行）
    ├── Stack → STACK.md
    ├── Features → FEATURES.md
    ├── Architecture → ARCHITECTURE.md
    └── Pitfalls → PITFALLS.md
    │
    ▼
Research Synthesizer → SUMMARY.md
    │
    ▼
需求提取 → REQUIREMENTS.md
    │
    ▼
Roadmapper → ROADMAP.md
    │
    ▼
用户批准 → STATE.md 初始化
```

### Phase 执行流程

```
discuss-phase → CONTEXT.md（用户偏好）
    │
    ▼
ui-phase → UI-SPEC.md（设计合约，可选）
    │
    ▼
plan-phase
    ├── Phase Researcher → RESEARCH.md
    ├── Planner → PLAN.md 文件
    └── Plan Checker → 验证循环（最多 3 次）
    │
    ▼
execute-phase
    ├── Wave 分析（依赖分组）
    ├── 每个计划一个 Executor → 代码 + 原子 commits
    ├── 每个计划的 SUMMARY.md
    └── Verifier → VERIFICATION.md
    │
    ▼
verify-work → UAT.md（用户验收测试）
    │
    ▼
ui-review → UI-REVIEW.md（视觉审计，可选）
```

### 上下文传播

每个 workflow 阶段产出的工件会输入到后续阶段：

```
PROJECT.md ────────────────────────────────────────────► 所有 agents
REQUIREMENTS.md ───────────────────────────────────────► Planner, Verifier, Auditor
ROADMAP.md ────────────────────────────────────────────► Orchestrators
STATE.md ──────────────────────────────────────────────► 所有 agents（决策、阻塞项）
CONTEXT.md（每个 phase）────────────────────────────────► Researcher, Planner, Executor
RESEARCH.md（每个 phase）──────────────────────────────► Planner, Plan Checker
PLAN.md（每个计划）─────────────────────────────────────► Executor, Plan Checker
SUMMARY.md（每个计划）──────────────────────────────────► Verifier, 状态跟踪
UI-SPEC.md（每个 phase）───────────────────────────────► Executor, UI Auditor
```

---

## 文件系统布局

### 安装文件

```
~/.claude/                          # Claude Code（全局安装）
├── commands/gsd/*.md               # 37 个斜杠命令
├── get-shit-done/
│   ├── bin/gsd-tools.cjs           # CLI 工具
│   ├── bin/lib/*.cjs               # 15 个领域模块
│   ├── workflows/*.md              # 42 个 workflow 定义
│   ├── references/*.md             # 13 个共享参考文档
│   └── templates/                  # 规划工件模板
├── agents/*.md                     # 15 个 agent 定义
├── hooks/
│   ├── gsd-statusline.js           # Statusline hook
│   ├── gsd-context-monitor.js      # 上下文警告 hook
│   └── gsd-check-update.js         # 更新检查 hook
├── settings.json                   # Hook 注册
└── VERSION                         # 已安装版本号
```

其他运行时的等效路径：
- **OpenCode：** `~/.config/opencode/` 或 `~/.opencode/`
- **Gemini CLI：** `~/.gemini/`
- **Codex：** `~/.codex/`（使用 skills 而非 commands）
- **Copilot：** `~/.github/`
- **Antigravity：** `~/.gemini/antigravity/`（全局）或 `./.agent/`（本地）

### 项目文件（`.planning/`）

```
.planning/
├── PROJECT.md              # 项目愿景、约束、决策、演化规则
├── REQUIREMENTS.md         # 范围化需求（v1/v2/out-of-scope）
├── ROADMAP.md              # Phase 分解及状态跟踪
├── STATE.md                # 活态记忆：位置、决策、阻塞项、指标
├── config.json             # Workflow 配置
├── MILESTONES.md           # 已完成 milestone 归档
├── research/               # 来自 /gsd:new-project 的领域研究
│   ├── SUMMARY.md
│   ├── STACK.md
│   ├── FEATURES.md
│   ├── ARCHITECTURE.md
│   └── PITFALLS.md
├── codebase/               # Brownfield 映射（来自 /gsd:map-codebase）
│   ├── STACK.md
│   ├── ARCHITECTURE.md
│   ├── CONVENTIONS.md
│   ├── CONCERNS.md
│   ├── STRUCTURE.md
│   ├── TESTING.md
│   └── INTEGRATIONS.md
├── phases/
│   └── XX-phase-name/
│       ├── XX-CONTEXT.md       # 用户偏好（来自 discuss-phase）
│       ├── XX-RESEARCH.md      # 生态研究（来自 plan-phase）
│       ├── XX-YY-PLAN.md       # 执行计划
│       ├── XX-YY-SUMMARY.md    # 执行结果
│       ├── XX-VERIFICATION.md  # 执行后验证
│       ├── XX-VALIDATION.md    # Nyquist 测试覆盖映射
│       ├── XX-UI-SPEC.md       # UI 设计合约（来自 ui-phase）
│       ├── XX-UI-REVIEW.md     # 视觉审计评分（来自 ui-review）
│       └── XX-UAT.md           # 用户验收测试结果
├── quick/                  # 快速任务跟踪
│   └── YYMMDD-xxx-slug/
│       ├── PLAN.md
│       └── SUMMARY.md
├── todos/
│   ├── pending/            # 已捕获的想法
│   └── done/               # 已完成的 todo
├── threads/               # 持久化 context thread（来自 /gsd:thread）
├── seeds/                 # 前瞻性想法（来自 /gsd:plant-seed）
├── debug/                  # 活跃的 debug 会话
│   ├── *.md                # 活跃会话
│   ├── resolved/           # 已归档的会话
│   └── knowledge-base.md   # 持久化的 debug 经验
├── ui-reviews/             # 来自 /gsd:ui-review 的截图（gitignored）
└── continue-here.md        # 上下文交接（来自 pause-work）
```

---

## 安装器架构

安装器（`bin/install.js`，约 3000 行）处理：

1. **运行时检测** —— 交互式提示或 CLI flags（`--claude`、`--opencode`、`--gemini`、`--codex`、`--copilot`、`--antigravity`、`--all`）
2. **位置选择** —— 全局（`--global`）或本地（`--local`）
3. **文件部署** —— 复制 commands、workflows、references、templates、agents、hooks
4. **运行时适配** —— 按运行时转换文件内容：
   - Claude Code：原样使用
   - OpenCode：将 agent frontmatter 转换为 `name:`、`model: inherit`、`mode: subagent`
   - Codex：从 commands 生成 TOML 配置 + skills
   - Copilot：映射工具名称（Read→read、Bash→execute 等）
   - Gemini：调整 hook 事件名称（`AfterTool` 而非 `PostToolUse`）
   - Antigravity：Skills-first 配 Google 模型等价物
5. **路径规范化** —— 将 `~/.claude/` 路径替换为运行时特定路径
6. **设置集成** —— 在运行时的 `settings.json` 中注册 hooks
7. **补丁备份** —— 从 v1.17 起，将本地修改的文件备份到 `gsd-local-patches/`，用于 `/gsd:reapply-patches`
8. **清单跟踪** —— 写入 `gsd-file-manifest.json` 以支持干净卸载
9. **卸载模式** —— `--uninstall` 移除所有 GSD 文件、hooks 和设置

### 平台处理

- **Windows：** 子进程使用 `windowsHide`，受保护目录的 EPERM/EACCES 防护，路径分隔符规范化
- **WSL：** 检测在 WSL 上运行的 Windows Node.js 并警告路径不匹配
- **Docker/CI：** 支持 `CLAUDE_CONFIG_DIR` 环境变量用于自定义配置目录位置

---

## Hook 系统

### 架构

```
运行时引擎（Claude Code / Gemini CLI）
    │
    ├── statusLine 事件 ──► gsd-statusline.js
    │   读取：stdin（session JSON）
    │   写入：stdout（格式化状态）、/tmp/claude-ctx-{session}.json（桥接）
    │
    ├── PostToolUse/AfterTool 事件 ──► gsd-context-monitor.js
    │   读取：stdin（tool 事件 JSON）、/tmp/claude-ctx-{session}.json（桥接）
    │   写入：stdout（hookSpecificOutput 含 additionalContext 警告）
    │
    └── SessionStart 事件 ──► gsd-check-update.js
        读取：VERSION 文件
        写入：~/.claude/cache/gsd-update-check.json（生成后台进程）
```

### 上下文监控器阈值

| 剩余上下文 | 级别 | Agent 行为 |
|-----------|------|-----------|
| > 35% | 正常 | 不注入警告 |
| ≤ 35% | WARNING | "避免开始新的复杂工作" |
| ≤ 25% | CRITICAL | "上下文即将耗尽，通知用户" |

防抖：重复警告之间需要 5 次工具使用。严重程度升级（WARNING→CRITICAL）绕过防抖。

### 安全属性

- 所有 hooks 包裹在 try/catch 中，出错时静默退出
- stdin 超时保护（3 秒）防止管道问题导致挂起
- 过期指标（>60 秒）被忽略
- 缺失的桥接文件被优雅处理（subagent、新会话）
- 上下文监控器是建议性的 —— 从不发出覆盖用户偏好的强制命令

### 安全 Hooks（v1.27）

**Prompt Guard**（`gsd-prompt-guard.js`）：
- 对 `.planning/` 文件的 Write/Edit 操作触发
- 扫描内容中的 prompt injection 模式（角色覆盖、指令绕过、系统标签注入）
- 仅建议 —— 记录检测结果，不阻止操作
- 模式内联（`security.cjs` 的子集），保证 hook 独立性

**Workflow Guard**（`gsd-workflow-guard.js`）：
- 对非 `.planning/` 文件的 Write/Edit 操作触发
- 检测 GSD workflow 上下文之外的文件编辑（没有活跃的 `/gsd:` 命令或 Task subagent）
- 建议使用 `/gsd:quick` 或 `/gsd:fast` 而非直接编辑
- 通过 `hooks.workflow_guard: true` 启用（默认：false）

---

## 运行时抽象

GSD 通过统一的 command/workflow 架构支持 6 种 AI 编码运行时：

| 运行时 | 命令格式 | Agent 系统 | 配置位置 |
|--------|---------|-----------|---------|
| Claude Code | `/gsd:command` | Task 生成 | `~/.claude/` |
| OpenCode | `/gsd-command` | Subagent 模式 | `~/.config/opencode/` |
| Gemini CLI | `/gsd:command` | Task 生成 | `~/.gemini/` |
| Codex | `$gsd-command` | Skills | `~/.codex/` |
| Copilot | `/gsd:command` | Agent 委托 | `~/.github/` |
| Antigravity | Skills | Skills | `~/.gemini/antigravity/` |

### 抽象点

1. **工具名称映射** —— 每个运行时有自己的工具名称（例如 Claude 的 `Bash` → Copilot 的 `execute`）
2. **Hook 事件名称** —— Claude 使用 `PostToolUse`，Gemini 使用 `AfterTool`
3. **Agent frontmatter** —— 每个运行时有自己的 agent 定义格式
4. **路径约定** —— 每个运行时将配置存储在不同目录
5. **模型引用** —— `inherit` profile 让 GSD 延迟到运行时的模型选择

安装器在安装时处理所有转换。Workflows 和 agents 以 Claude Code 的原生格式编写，在部署时进行转换。
