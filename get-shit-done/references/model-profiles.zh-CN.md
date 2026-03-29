# Model Profiles

Model profiles 控制每个 GSD agent 使用的 Claude model。这允许在质量和 token 消耗之间取得平衡，或继承当前选择的 session model。

## Profile 定义

| Agent | `quality` | `balanced` | `budget` | `inherit` |
|-------|-----------|------------|----------|-----------|
| gsd-planner | opus | opus | sonnet | inherit |
| gsd-roadmapper | opus | sonnet | sonnet | inherit |
| gsd-executor | opus | sonnet | sonnet | inherit |
| gsd-phase-researcher | opus | sonnet | haiku | inherit |
| gsd-project-researcher | opus | sonnet | haiku | inherit |
| gsd-research-synthesizer | sonnet | sonnet | haiku | inherit |
| gsd-debugger | opus | sonnet | sonnet | inherit |
| gsd-codebase-mapper | sonnet | haiku | haiku | inherit |
| gsd-verifier | sonnet | sonnet | haiku | inherit |
| gsd-plan-checker | sonnet | sonnet | haiku | inherit |
| gsd-integration-checker | sonnet | sonnet | haiku | inherit |
| gsd-nyquist-auditor | sonnet | sonnet | haiku | inherit |

## Profile 理念

**quality** — 最大推理能力
- 所有决策 agent 使用 Opus
- 只读验证使用 Sonnet
- 适用场景：有配额可用，关键架构工作

**balanced**（默认）— 智能分配
- 仅在规划时使用 Opus（架构决策发生的地方）
- 执行和研究使用 Sonnet（遵循明确指令）
- 验证使用 Sonnet（需要推理，不只是模式匹配）
- 适用场景：正常开发，质量和成本的良好平衡

**budget** — 最小化 Opus 使用
- 所有写代码的场景使用 Sonnet
- 研究和验证使用 Haiku
- 适用场景：节省配额、高容量工作、不太关键的 phases

**inherit** — 跟随当前 session model
- 所有 agent 解析为 `inherit`
- 最适合交互式切换 model 的场景（例如 OpenCode `/model`）
- **使用非 Anthropic 提供商时必须**（OpenRouter、本地 model 等）— 否则 GSD 可能直接调用 Anthropic model，产生意外费用
- 适用场景：希望 GSD 跟随你当前选择的运行时 model

## 使用非 Claude 运行时（Codex、OpenCode、Gemini CLI）

当安装到非 Claude 运行时时，GSD 安装器在 `~/.gsd/defaults.json` 中设置 `resolve_model_ids: "omit"`。这为所有 agent 返回空的 model 参数，因此每个 agent 使用运行时的默认 model。无需手动设置。

要为不同 agent 分配不同的 model，添加 `model_overrides`，包含运行时识别的 model ID：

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

相同的分层逻辑适用：规划和调试使用更强的 model，执行和映射使用更便宜的 model。

## 在 Claude Code 中使用非 Anthropic 提供商（OpenRouter、本地）

如果你在 Claude Code 中使用 OpenRouter、本地 model 或任何非 Anthropic 提供商，设置 `inherit` profile 以防止 GSD 为 subagents 调用 Anthropic model：

```bash
# 通过 settings command
/gsd:settings
# → 为 model profile 选择 "Inherit"

# 或手动在 .planning/config.json 中
{
  "model_profile": "inherit"
}
```

如果不使用 `inherit`，GSD 的默认 `balanced` profile 会为每种 agent 类型生成特定的 Anthropic model（`opus`、`sonnet`、`haiku`），这可能导致通过非 Anthropic 提供商产生额外的 API 费用。

## 解析逻辑

编排器在生成前解析 model：

```
1. 读取 .planning/config.json
2. 检查 model_overrides 是否有针对该 agent 的覆盖
3. 如果没有覆盖，在 profile 表中查找 agent
4. 将 model 参数传递给 Task 调用
```

## Per-Agent 覆盖

覆盖特定 agent 而无需更改整个 profile：

```json
{
  "model_profile": "balanced",
  "model_overrides": {
    "gsd-executor": "opus",
    "gsd-planner": "haiku"
  }
}
```

覆盖优先于 profile。有效值：`opus`、`sonnet`、`haiku`、`inherit`，或任何完全限定的 model ID（例如 `"o3"`、`"openai/o3"`、`"google/gemini-2.5-pro"`）。

## 切换 Profiles

运行时：`/gsd:set-profile <profile>`

Per-project 默认值：在 `.planning/config.json` 中设置：
```json
{
  "model_profile": "balanced"
}
```

## 设计原理

**为什么 gsd-planner 使用 Opus？**
规划涉及架构决策、目标分解和任务设计。这是 model 质量影响最大的地方。

**为什么 gsd-executor 使用 Sonnet？**
执行器遵循明确的 PLAN.md 指令。plan 已包含推理；执行是实现。

**为什么 balanced 中验证者使用 Sonnet（而非 Haiku）？**
验证需要从目标反向推理 — 检查代码是否*交付*了 phase 承诺的内容，而不只是模式匹配。Sonnet 能很好地处理这一点；Haiku 可能遗漏细微的差距。

**为什么 gsd-codebase-mapper 使用 Haiku？**
只读探索和模式提取。不需要推理，只需从文件内容中提取结构化输出。

**为什么用 `inherit` 而非直接传 `opus`？**
Claude Code 的 `"opus"` 别名映射到特定的 model 版本。组织可能阻止旧版 opus 同时允许新版。GSD 对 opus 级别的 agent 返回 `"inherit"`，使其使用用户在 session 中配置的任何 opus 版本。这避免了版本冲突和静默回退到 Sonnet。

**为什么有 `inherit` profile？**
一些运行时（包括 OpenCode）允许用户在运行时切换 model（`/model`）。`inherit` profile 使所有 GSD subagents 与该实时选择保持一致。
