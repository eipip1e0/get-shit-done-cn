# GSD 配置参考

> 完整的配置 schema、workflow 开关、model profile 和 git 分支选项。功能上下文请参阅 [功能参考](FEATURES.md)。

---

## 配置文件

GSD 将项目设置存储在 `.planning/config.json` 中。在 `/gsd:new-project` 时创建，通过 `/gsd:settings` 更新。

### 完整 Schema

```json
{
  "mode": "interactive",
  "granularity": "standard",
  "model_profile": "balanced",
  "model_overrides": {},
  "planning": {
    "commit_docs": true,
    "search_gitignored": false
  },
  "workflow": {
    "research": true,
    "plan_check": true,
    "verifier": true,
    "auto_advance": false,
    "nyquist_validation": true,
    "ui_phase": true,
    "ui_safety_gate": true,
    "node_repair": true,
    "node_repair_budget": 2,
    "research_before_questions": false,
    "discuss_mode": "discuss",
    "skip_discuss": false,
    "text_mode": false
  },
  "hooks": {
    "context_warnings": true,
    "workflow_guard": false
  },
  "parallelization": {
    "enabled": true,
    "plan_level": true,
    "task_level": false,
    "skip_checkpoints": true,
    "max_concurrent_agents": 3,
    "min_plans_for_parallel": 2
  },
  "git": {
    "branching_strategy": "none",
    "phase_branch_template": "gsd/phase-{phase}-{slug}",
    "milestone_branch_template": "gsd/{milestone}-{slug}",
    "quick_branch_template": null
  },
  "gates": {
    "confirm_project": true,
    "confirm_phases": true,
    "confirm_roadmap": true,
    "confirm_breakdown": true,
    "confirm_plan": true,
    "execute_next_plan": true,
    "issues_review": true,
    "confirm_transition": true
  },
  "safety": {
    "always_confirm_destructive": true,
    "always_confirm_external_services": true
  },
  "agent_skills": {}
}
```

---

## 核心设置

| 设置 | 类型 | 选项 | 默认值 | 描述 |
|------|------|------|--------|------|
| `mode` | enum | `interactive`、`yolo` | `interactive` | `yolo` 自动批准决策；`interactive` 在每步确认 |
| `granularity` | enum | `coarse`、`standard`、`fine` | `standard` | 控制 phase 数量：`coarse`（3-5）、`standard`（5-8）、`fine`（8-12） |
| `model_profile` | enum | `quality`、`balanced`、`budget`、`inherit` | `balanced` | 每个 agent 的模型 tier（参见 [模型 Profile](#模型-profile)） |

> **注意：** `granularity` 在 v1.22.3 中从 `depth` 重命名。现有配置会自动迁移。

---

## Workflow 开关

所有 workflow 开关遵循 **缺省 = 启用** 模式。如果 config 中缺少某个键，则默认为 `true`。

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `workflow.research` | boolean | `true` | 在规划每个 phase 之前进行领域调查 |
| `workflow.plan_check` | boolean | `true` | 计划验证循环（最多 3 次迭代） |
| `workflow.verifier` | boolean | `true` | 执行后针对 phase 目标的验证 |
| `workflow.auto_advance` | boolean | `false` | 自动链式执行 discuss → plan → execute 不停止 |
| `workflow.nyquist_validation` | boolean | `true` | plan-phase 研究期间的测试覆盖映射 |
| `workflow.ui_phase` | boolean | `true` | 为前端 phase 生成 UI 设计合约 |
| `workflow.ui_safety_gate` | boolean | `true` | 在 plan-phase 期间提示为前端 phase 运行 /gsd:ui-phase |
| `workflow.node_repair` | boolean | `true` | 验证失败时自主任务修复 |
| `workflow.node_repair_budget` | number | `2` | 每个失败任务的最大修复尝试次数 |
| `workflow.research_before_questions` | boolean | `false` | 在讨论提问之前而非之后运行研究 |
| `workflow.discuss_mode` | string | `'discuss'` | 控制 `/gsd:discuss-phase` 收集上下文的方式。`'discuss'`（默认）逐个提问。`'assumptions'` 先读取代码库，生成带置信度的结构化假设，仅要求你纠正错误的部分。在 v1.28 中添加 |
| `workflow.skip_discuss` | boolean | `false` | 为 `true` 时，`/gsd:autonomous` 完全跳过 discuss-phase，从 ROADMAP phase 目标写入最小的 CONTEXT.md。适用于开发者偏好已完全记录在 PROJECT.md/REQUIREMENTS.md 中的项目。在 v1.28 中添加 |
| `workflow.text_mode` | boolean | `false` | 用纯文本编号列表替代 AskUserQuestion TUI 菜单。在 Claude Code 远程会话（`/rc` 模式）中 TUI 菜单无法渲染时需要。也可在 discuss-phase 上通过 `--text` flag 按会话设置。在 v1.28 中添加 |

### 推荐预设

| 场景 | mode | granularity | profile | research | plan_check | verifier |
|------|------|-------------|---------|----------|------------|----------|
| 原型开发 | `yolo` | `coarse` | `budget` | `false` | `false` | `false` |
| 正常开发 | `interactive` | `standard` | `balanced` | `true` | `true` | `true` |
| 生产发布 | `interactive` | `fine` | `quality` | `true` | `true` | `true` |

---

## 规划设置

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `planning.commit_docs` | boolean | `true` | `.planning/` 文件是否提交到 git |
| `planning.search_gitignored` | boolean | `false` | 在广泛搜索中添加 `--no-ignore` 以包含 `.planning/` |

### 自动检测

如果 `.planning/` 在 `.gitignore` 中，则 `commit_docs` 自动为 `false`，无论 config.json 如何设置。这防止了 git 错误。

---

## Hook 设置

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `hooks.context_warnings` | boolean | `true` | 通过 context monitor hook 显示 context window 使用警告 |
| `hooks.workflow_guard` | boolean | `false` | 在 GSD workflow 上下文之外进行文件编辑时警告（建议使用 `/gsd:quick` 或 `/gsd:fast`） |

Prompt injection guard hook（`gsd-prompt-guard.js`）始终活跃且无法禁用 —— 它是安全功能，不是 workflow 开关。

### 私有规划设置

要将规划工件排除在 git 之外：

1. 设置 `planning.commit_docs: false` 和 `planning.search_gitignored: true`
2. 将 `.planning/` 添加到 `.gitignore`
3. 如果之前已跟踪：`git rm -r --cached .planning/ && git commit -m "chore: stop tracking planning docs"`

---

## Agent Skills 注入

将自定义 skill 文件注入 GSD subagent prompt。Skills 在 agent 生成时被读取，为它们提供超出 CLAUDE.md 的项目特定指令。

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `agent_skills` | object | `{}` | agent 类型到 skill 目录路径的映射 |

### 配置

在 `.planning/config.json` 中添加 `agent_skills` section，将 agent 类型映射到 skill 目录路径数组（相对于项目根目录）：

```json
{
  "agent_skills": {
    "gsd-executor": ["skills/testing-standards", "skills/api-conventions"],
    "gsd-planner": ["skills/architecture-rules"],
    "gsd-verifier": ["skills/acceptance-criteria"]
  }
}
```

每个路径必须是包含 `SKILL.md` 文件的目录。路径经过安全性验证（不允许穿越项目根目录）。

### 支持的 Agent 类型

任何 GSD agent 类型都可以接收 skills。常见类型：

- `gsd-executor` -- 执行实现计划
- `gsd-planner` -- 创建 phase 计划
- `gsd-checker` -- 验证计划质量
- `gsd-verifier` -- 执行后验证
- `gsd-researcher` -- Phase 研究
- `gsd-project-researcher` -- 新项目研究
- `gsd-debugger` -- 诊断 agent
- `gsd-codebase-mapper` -- 代码库分析
- `gsd-advisor` -- discuss-phase 顾问
- `gsd-ui-researcher` -- UI 设计合约创建
- `gsd-ui-checker` -- UI spec 验证
- `gsd-roadmapper` -- Roadmap 创建
- `gsd-synthesizer` -- 研究综合

### 工作原理

在生成时，workflows 调用 `node gsd-tools.cjs agent-skills <type>` 来加载配置的 skills。如果该 agent 类型有 skills，它们将作为 `<agent_skills>` 块注入 Task() prompt：

```xml
<agent_skills>
Read these user-configured skills:
- @skills/testing-standards/SKILL.md
- @skills/api-conventions/SKILL.md
</agent_skills>
```

如果没有配置 skills，则省略该块（零开销）。

### CLI

通过 CLI 设置 skills：

```bash
node gsd-tools.cjs config-set agent_skills.gsd-executor '["skills/my-skill"]'
```

---

## 并行化设置

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `parallelization.enabled` | boolean | `true` | 同时运行独立计划 |
| `parallelization.plan_level` | boolean | `true` | 在计划级别并行化 |
| `parallelization.task_level` | boolean | `false` | 在计划内并行化任务 |
| `parallelization.skip_checkpoints` | boolean | `true` | 在并行执行期间跳过 checkpoint |
| `parallelization.max_concurrent_agents` | number | `3` | 最大同时 agent 数 |
| `parallelization.min_plans_for_parallel` | number | `2` | 触发并行执行的最小计划数 |

> **Pre-commit hooks 和并行执行**：启用并行化时，executor agent 使用 `--no-verify` commit 以避免构建锁竞争（例如 Rust 项目中的 cargo lock 冲突）。Orchestrator 在每个 wave 完成后验证一次 hooks。STATE.md 写入通过文件级锁保护，防止并发写入损坏。如果需要每个 commit 都运行 hooks，请设置 `parallelization.enabled: false`。

---

## Git 分支

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `git.branching_strategy` | enum | `none` | `none`、`phase` 或 `milestone` |
| `git.phase_branch_template` | string | `gsd/phase-{phase}-{slug}` | Phase 策略的分支名模板 |
| `git.milestone_branch_template` | string | `gsd/{milestone}-{slug}` | Milestone 策略的分支名模板 |
| `git.quick_branch_template` | string 或 null | `null` | `/gsd:quick` 任务的可选分支名模板 |

### 策略对比

| 策略 | 创建分支 | 范围 | 合并点 | 最适合 |
|------|---------|------|--------|--------|
| `none` | 从不 | N/A | N/A | 个人开发、简单项目 |
| `phase` | 在 `execute-phase` 开始时 | 一个 phase | 用户在 phase 后合并 | 每个 phase 的代码审查、细粒度回滚 |
| `milestone` | 在第一个 `execute-phase` 时 | milestone 中的所有 phase | 在 `complete-milestone` 时 | 发布分支、每个版本的 PR |

### 模板变量

| 变量 | 可用模板 | 示例 |
|------|---------|------|
| `{phase}` | `phase_branch_template` | `03`（补零） |
| `{slug}` | 两个模板 | `user-authentication`（小写、连字符） |
| `{milestone}` | `milestone_branch_template` | `v1.0` |
| `{num}` / `{quick}` | `quick_branch_template` | `260317-abc`（快速任务 ID） |

快速任务分支示例：

```json
"git": {
  "quick_branch_template": "gsd/quick-{num}-{slug}"
}
```

### Milestone 完成时的合并选项

| 选项 | Git 命令 | 结果 |
|------|---------|------|
| Squash 合并（推荐） | `git merge --squash` | 每个分支一个干净的 commit |
| 带历史合并 | `git merge --no-ff` | 保留所有单独的 commit |
| 不合并直接删除 | `git branch -D` | 丢弃分支工作 |
| 保留分支 | （无） | 后续手动处理 |

---

## Gate 设置

控制 workflow 期间的确认提示。

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `gates.confirm_project` | boolean | `true` | 在确定前确认项目详情 |
| `gates.confirm_phases` | boolean | `true` | 确认 phase 分解 |
| `gates.confirm_roadmap` | boolean | `true` | 在继续前确认 roadmap |
| `gates.confirm_breakdown` | boolean | `true` | 确认任务分解 |
| `gates.confirm_plan` | boolean | `true` | 在执行前确认每个计划 |
| `gates.execute_next_plan` | boolean | `true` | 在执行下一个计划前确认 |
| `gates.issues_review` | boolean | `true` | 在创建修复计划前审查问题 |
| `gates.confirm_transition` | boolean | `true` | 确认 phase 转换 |

---

## 安全设置

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `safety.always_confirm_destructive` | boolean | `true` | 确认破坏性操作（删除、覆盖） |
| `safety.always_confirm_external_services` | boolean | `true` | 确认外部服务交互 |

---

## Hook 设置

| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `hooks.context_warnings` | boolean | `true` | 在会话期间显示 context window 使用警告 |

---

## 模型 Profile

### Profile 定义

| Agent | `quality` | `balanced` | `budget` | `inherit` |
|-------|-----------|------------|----------|-----------|
| gsd-planner | Opus | Opus | Sonnet | Inherit |
| gsd-roadmapper | Opus | Sonnet | Sonnet | Inherit |
| gsd-executor | Opus | Sonnet | Sonnet | Inherit |
| gsd-phase-researcher | Opus | Sonnet | Haiku | Inherit |
| gsd-project-researcher | Opus | Sonnet | Haiku | Inherit |
| gsd-research-synthesizer | Sonnet | Sonnet | Haiku | Inherit |
| gsd-debugger | Opus | Sonnet | Sonnet | Inherit |
| gsd-codebase-mapper | Sonnet | Haiku | Haiku | Inherit |
| gsd-verifier | Sonnet | Sonnet | Haiku | Inherit |
| gsd-plan-checker | Sonnet | Sonnet | Haiku | Inherit |
| gsd-integration-checker | Sonnet | Sonnet | Haiku | Inherit |
| gsd-nyquist-auditor | Sonnet | Sonnet | Haiku | Inherit |

### 每个 Agent 的覆盖

在不更改整个 profile 的情况下覆盖特定 agent：

```json
{
  "model_profile": "balanced",
  "model_overrides": {
    "gsd-executor": "opus",
    "gsd-planner": "haiku"
  }
}
```

有效的覆盖值：`opus`、`sonnet`、`haiku`、`inherit`，或任何完全限定的模型 ID（如 `"openai/o3"`、`"google/gemini-2.5-pro"`）。

### 非 Claude 运行时（Codex、OpenCode、Gemini CLI）

当 GSD 为非 Claude 运行时安装时，安装器自动在 `~/.gsd/defaults.json` 中设置 `resolve_model_ids: "omit"`。这导致 GSD 为所有 agent 返回空的模型参数，因此每个 agent 使用运行时配置的模型。默认情况下无需额外设置。

如果希望不同的 agent 使用不同的模型，请使用带有运行时可识别的完全限定模型 ID 的 `model_overrides`：

```json
{
  "resolve_model_ids": "omit",
  "model_overrides": {
    "gsd-planner": "o3",
    "gsd-executor": "o4-mini",
    "gsd-debugger": "o3",
    "gsd-codebase-mapper": "o4-mini"
  }
}
```

意图与 Claude profile tier 相同 —— 在规划和调试（推理质量最重要）时使用更强的模型，在执行和映射（计划已包含推理）时使用更便宜的模型。

**何时使用哪种方案：**

| 场景 | 设置 | 效果 |
|------|------|------|
| 非 Claude 运行时，单模型 | `resolve_model_ids: "omit"`（安装器默认） | 所有 agent 使用运行时的默认模型 |
| 非 Claude 运行时，分层模型 | `resolve_model_ids: "omit"` + `model_overrides` | 命名 agent 使用特定模型，其他使用运行时默认 |
| Claude Code 使用 OpenRouter/本地 provider | `model_profile: "inherit"` | 所有 agent 跟随会话模型 |
| Claude Code 使用 OpenRouter，分层 | `model_profile: "inherit"` + `model_overrides` | 命名 agent 使用特定模型，其他继承 |

**`resolve_model_ids` 值：**

| 值 | 行为 | 使用场景 |
|----|------|---------|
| `false`（默认） | 返回 Claude 别名（`opus`、`sonnet`、`haiku`） | 使用原生 Anthropic API 的 Claude Code |
| `true` | 将别名映射到完整 Claude 模型 ID（`claude-opus-4-0`） | 需要完整 ID 的 API |
| `"omit"` | 返回空字符串（运行时选择其默认模型） | 非 Claude 运行时（Codex、OpenCode、Gemini CLI） |

### Profile 哲学

| Profile | 理念 | 使用场景 |
|---------|------|---------|
| `quality` | 所有决策用 Opus，验证用 Sonnet | 有配额、关键架构工作 |
| `balanced` | 仅规划用 Opus，其他都用 Sonnet | 正常开发（默认） |
| `budget` | 写代码用 Sonnet，研究/验证用 Haiku | 高量工作、不太关键的 phase |
| `inherit` | 所有 agent 使用当前会话模型 | 动态模型切换、**非 Anthropic provider**（OpenRouter、本地模型） |

---

## 环境变量

| 变量 | 用途 |
|------|------|
| `CLAUDE_CONFIG_DIR` | 覆盖默认配置目录（`~/.claude/`） |
| `GEMINI_API_KEY` | 由 context monitor 检测以切换 hook 事件名称 |
| `WSL_DISTRO_NAME` | 由安装器检测以处理 WSL 路径 |

---

## 全局默认值

将设置保存为未来项目的全局默认值：

**位置：** `~/.gsd/defaults.json`

当 `/gsd:new-project` 创建新的 `config.json` 时，它会读取全局默认值并将它们合并为起始配置。每个项目的设置始终覆盖全局设置。
