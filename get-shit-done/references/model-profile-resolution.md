# Model Profile 解析

在编排开始时解析一次 model profile，然后用于所有 Task 生成。

## 解析模式

```bash
MODEL_PROFILE=$(cat .planning/config.json 2>/dev/null | grep -o '"model_profile"[[:space:]]*:[[:space:]]*"[^"]*"' | grep -o '"[^"]*"$' | tr -d '"' || echo "balanced")
```

默认值：如果未设置或配置缺失，默认为 `balanced`。

## 查找表

@~/.claude/get-shit-done/references/model-profiles.md

在表中查找 agent 对应已解析的 profile。将 model 参数传递给 Task 调用：

```
Task(
  prompt="...",
  subagent_type="gsd-planner",
  model="{resolved_model}"  # "inherit"、"sonnet" 或 "haiku"
)
```

**注意：** Opus 级别的 agent 解析为 `"inherit"`（而非 `"opus"`）。这导致 agent 使用父 session 的 model，避免与可能阻止特定 opus 版本的组织策略发生冲突。

如果 `model_profile` 为 `"inherit"`，所有 agent 解析为 `"inherit"`（对 OpenCode `/model` 有用）。

## 使用方法

1. 在编排开始时解析一次
2. 存储 profile 值
3. 在生成每个 agent 时从表中查找其 model
4. 将 model 参数传递给每个 Task 调用（值：`"inherit"`、`"sonnet"`、`"haiku"`）
