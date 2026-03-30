<purpose>
向 roadmap 中当前 milestone 末尾添加一个新的整数 phase。自动计算下一个 phase 编号、创建 phase 目录并更新 roadmap 结构。
</purpose>

<required_reading>
在开始之前，读取调用 prompt 的 execution_context 中引用的所有文件。
</required_reading>

<process>

<step name="parse_arguments">
解析命令参数：
- 所有参数作为 phase 描述
- 示例：`/gsd:add-phase 添加认证` → 描述 = "添加认证"
- 示例：`/gsd:add-phase 修复关键性能问题` → 描述 = "修复关键性能问题"

如果未提供参数：

```
ERROR: 需要 phase 描述
用法: /gsd:add-phase <描述>
示例: /gsd:add-phase 添加认证系统
```

退出。
</step>

<step name="init_context">
加载 phase 操作上下文：

```bash
INIT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init phase-op "0")
if [[ "$INIT" == @file:* ]]; then INIT=$(cat "${INIT#@file:}"); fi
```

从 init JSON 中检查 `roadmap_exists`。如果为 false：
```
ERROR: 未找到 roadmap (.planning/ROADMAP.md)
运行 /gsd:new-project 进行初始化。
```
退出。
</step>

<step name="add_phase">
**委托 gsd-tools 执行 phase 添加：**

```bash
RESULT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" phase add "${description}")
```

CLI 处理：
- 查找已存在的最大整数 phase 编号
- 计算下一个 phase 编号（最大值 + 1）
- 从描述生成 slug
- 创建 phase 目录 (`.planning/phases/{NN}-{slug}/`)
- 将 phase 条目插入 ROADMAP.md，包含 Goal、Depends on 和 Plans 部分

从结果中提取：`phase_number`、`padded`、`name`、`slug`、`directory`。
</step>

<step name="update_project_state">
更新 STATE.md 以反映新 phase：

1. 读取 `.planning/STATE.md`
2. 在 "## Accumulated Context" → "### Roadmap Evolution" 下添加条目：
   ```
   - Phase {N} 已添加：{description}
   ```

如果 "Roadmap Evolution" 部分不存在，则创建它。
</step>

<step name="completion">
展示完成摘要：

```
Phase {N} 已添加到当前 milestone：
- 描述：{description}
- 目录：.planning/phases/{phase-num}-{slug}/
- 状态：尚未规划

Roadmap 已更新：.planning/ROADMAP.md

---

## ▶ 下一步

**Phase {N}: {description}**

`/gsd:plan-phase {N}`

<sub>先 `/clear` → 刷新上下文窗口</sub>

---

**也可用：**
- `/gsd:add-phase <描述>` — 添加另一个 phase
- 查看 roadmap

---
```
</step>

</process>

<success_criteria>
- [ ] `gsd-tools phase add` 成功执行
- [ ] Phase 目录已创建
- [ ] Roadmap 已更新，包含新 phase 条目
- [ ] STATE.md 已更新，包含 roadmap 演进记录
- [ ] 已告知用户下一步操作
</success_criteria>
