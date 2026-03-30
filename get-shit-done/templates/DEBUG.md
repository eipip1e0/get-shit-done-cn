# Debug 模板

用于 `.planning/debug/[slug].md` 的模板 — 活跃的 debug session 追踪。

---

## 文件模板

```markdown
---
status: gathering | investigating | fixing | verifying | awaiting_human_verify | resolved
trigger: "[用户原始输入]"
created: [ISO 时间戳]
updated: [ISO 时间戳]
---

## 当前焦点
<!-- 每次更新时覆写 - 始终反映当前状态 -->

hypothesis: [当前正在验证的假设]
test: [如何测试]
expecting: [结果为真/假意味着什么]
next_action: [立即下一步]

## 症状
<!-- 在 gathering 阶段写入，之后不可变 -->

expected: [应该发生什么]
actual: [实际发生了什么]
errors: [错误信息（如有）]
reproduction: [如何复现]
started: [何时出现问题 / 始终存在]

## 已排除
<!-- 仅追加 - 防止 /clear 后重新调查已排除的假设 -->

- hypothesis: [被证明错误的假设]
  evidence: [推翻该假设的证据]
  timestamp: [排除时间]

## 证据
<!-- 仅追加 - 调查过程中发现的事实 -->

- timestamp: [发现时间]
  checked: [检查了什么]
  found: [观察到了什么]
  implication: [这意味着什么]

## 解决方案
<!-- 随理解深入覆写 -->

root_cause: [找到前为空]
fix: [应用前为空]
verification: [验证前为空]
files_changed: []
```

---

<section_rules>

**Frontmatter（status, trigger, timestamps）：**
- `status`：覆写 - 反映当前 phase
- `trigger`：不可变 - 用户原始输入，永不改变
- `created`：不可变 - 仅设置一次
- `updated`：覆写 - 每次变更时更新

**当前焦点：**
- 每次更新时完全覆写
- 始终反映 Claude 当前正在做什么
- 如果 Claude 在 /clear 后读取此文件，它能精确知道从哪里恢复
- 字段：hypothesis, test, expecting, next_action

**症状：**
- 在初始 gathering 阶段写入
- gathering 完成后不可变
- 作为我们要修复什么的参考点
- 字段：expected, actual, errors, reproduction, started

**已排除：**
- 仅追加 - 永不删除条目
- 防止在 context reset 后重新调查死胡同
- 每个条目：假设、推翻它的证据、时间戳
- 对跨 /clear 边界的效率至关重要

**证据：**
- 仅追加 - 永不删除条目
- 调查过程中发现的事实
- 每个条目：时间戳、检查了什么、发现了什么、意味着什么
- 为 root cause 构建依据

**解决方案：**
- 随理解深入覆写
- 尝试修复时可能多次更新
- 最终状态显示确认的 root cause 和已验证的修复
- 字段：root_cause, fix, verification, files_changed

</section_rules>

<lifecycle>

**创建：** 当 /gsd:debug 被调用时立即创建
- 使用用户输入的 trigger 创建文件
- 设置 status 为 "gathering"
- 当前焦点：next_action = "gather symptoms"
- 症状：待填写

**症状收集期间：**
- 随用户回答问题更新症状部分
- 随每个问题更新当前焦点
- 完成后：status → "investigating"

**调查期间：**
- 每个假设覆写当前焦点
- 每个发现追加到证据
- 假设被推翻时追加到已排除
- 更新 frontmatter 中的时间戳

**修复期间：**
- status → "fixing"
- 确认后更新解决方案.root_cause
- 应用后更新解决方案.fix
- 更新解决方案.files_changed

**验证期间：**
- status → "verifying"
- 用结果更新解决方案.verification
- 如果验证失败：status → "investigating"，重试

**自我验证通过后：**
- status → "awaiting_human_verify"
- 在 checkpoint 中请求用户明确确认
- 尚未将文件移动到 resolved

**解决时：**
- status → "resolved"
- 将文件移动到 .planning/debug/resolved/（仅在用户确认修复后）

</lifecycle>

<resume_behavior>

当 Claude 在 /clear 后读取此文件时：

1. 解析 frontmatter → 了解状态
2. 读取当前焦点 → 精确了解正在做什么
3. 读取已排除 → 知道不要重试什么
4. 读取证据 → 知道已经了解了什么
5. 从 next_action 继续

该文件就是 debugging 的大脑。Claude 应该能从任何中断点完美恢复。

</resume_behavior>

<size_constraint>

保持 debug 文件聚焦：
- 证据条目：每个 1-2 行，仅事实
- 已排除：简洁 - 假设 + 失败原因
- 无叙述性文字 - 仅结构化数据

如果证据增长到很大（10+ 条目），考虑是否在兜圈子。检查已排除部分确保没有重复调查。

</size_constraint>
