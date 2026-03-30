<purpose>
跨 phase 审计所有 UAT 和验证文件。查找每个未完成项（pending、skipped、blocked、human_needed），可选地对照代码库验证以检测过时文档，并生成优先级排序的人工测试计划。
</purpose>

<process>

<step name="initialize">
运行 CLI 审计：

```bash
AUDIT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" audit-uat --raw)
```

解析 JSON 的 `results` 数组和 `summary` 对象。

如果 `summary.total_items` 为 0：
```
## 全部清除

所有 phase 中未发现未完成的 UAT 或验证项。
所有测试已通过、已解决或已诊断并有修复计划。
```
在此停止。
</step>

<step name="categorize">
按现在可操作 vs 需要前置条件分组：

**现在可测试**（无外部依赖）：
- `pending` — 测试从未运行
- `human_uat` — 人工验证项
- `skipped_unresolved` — 跳过但无明确阻塞原因

**需要前置条件：**
- `server_blocked` — 需要外部服务器运行
- `device_needed` — 需要物理设备（非模拟器）
- `build_needed` — 需要发布/预览版本
- `third_party` — 需要外部服务配置

对"现在可测试"中的每个项，使用 Grep/Read 检查底层功能是否仍在代码库中：
- 如果测试引用的组件/函数已不存在 → 标记为 `stale`
- 如果测试引用的代码已被大幅重写 → 标记为 `needs_update`
- 否则 → 标记为 `active`
</step>

<step name="present">
展示审计报告：

```
## UAT 审计报告

**{total_items} 个未完成项，跨 {total_files} 个文件，{phase_count} 个 phases**

### 现在可测试 ({count})

| # | Phase | 测试 | 描述 | 状态 |
|---|-------|------|------|------|
| 1 | {phase} | {test_name} | {expected} | {active/stale/needs_update} |
...

### 需要前置条件 ({count})

| # | Phase | 测试 | 被阻塞原因 | 描述 |
|---|-------|------|-----------|------|
| 1 | {phase} | {test_name} | {category} | {expected} |
...

### 过时项（可关闭）({count})

| # | Phase | 测试 | 为何过时 |
|---|-------|------|---------|
| 1 | {phase} | {test_name} | {reason} |
...

---

## 建议操作

1. **关闭过时项：** `/gsd:verify-work {phase}` — 将过时测试标记为已解决
2. **运行活跃测试：** 下方的人工 UAT 测试计划
3. **前置条件满足时：** 用 `/gsd:verify-work {phase}` 重新测试被阻塞项
```
</step>

<step name="test_plan">
为"现在可测试" + "active" 项生成人工 UAT 测试计划：

按可一起测试的内容分组（同一屏幕、同一功能、同一前置条件）：

```
## 人工 UAT 测试计划

### 组 1：{类别 — 如"计费流程"}
前置条件：{需要运行/配置的内容}

1. **{测试名称}**（Phase {N}）
   - 导航到：{位置}
   - 执行：{操作}
   - 预期：{预期行为}

2. **{测试名称}**（Phase {N}）
   ...

### 组 2：{类别}
...
```
</step>

</process>
