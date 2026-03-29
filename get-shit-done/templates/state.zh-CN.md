# State 模板

用于 `.planning/STATE.md` 的模板 — 项目的活跃记忆。

---

## 文件模板

```markdown
# 项目状态

## 项目引用

参见：.planning/PROJECT.md (更新于 [date])

**核心价值：** [来自 PROJECT.md 核心价值部分的一句话]
**当前焦点：** [当前 phase 名称]

## 当前位置

Phase：[Y] 个中的第 [X] 个 ([Phase 名称])
Plan：当前 phase 中 [B] 个中的第 [A] 个
状态：[Ready to plan / Planning / Ready to execute / In progress / Phase complete]
最近活动：[YYYY-MM-DD] — [发生了什么]

进度：[░░░░░░░░░░] 0%

## 性能指标

**速度：**
- 总完成 plans：[N]
- 平均时长：[X] 分钟
- 总执行时间：[X.X] 小时

**按 Phase：**

| Phase | Plans | 总计 | 平均/Plan |
|-------|-------|------|----------|
| - | - | - | - |

**最近趋势：**
- 最近 5 个 plans：[时长]
- 趋势：[改善 / 稳定 / 退化]

*每次 plan 完成后更新*

## 累计上下文

### 决策

决策记录在 PROJECT.md 关键决策表中。
影响当前工作的最近决策：

- [Phase X]：[决策摘要]
- [Phase Y]：[决策摘要]

### 待处理的 Todos

[来自 .planning/todos/pending/ — session 中捕获的想法]

暂无。

### 阻塞/关注

[影响未来工作的问题]

暂无。

## Session 连续性

上次 session：[YYYY-MM-DD HH:MM]
停在：[最后完成动作的描述]
恢复文件：[.continue-here*.md 路径（如存在），否则 "无"]
```

<purpose>

STATE.md 是跨越所有 phases 和 sessions 的项目短期记忆。

**解决的问题：** 信息捕获在 summaries、issues 和 decisions 中但未被系统性地消费。Sessions 在无上下文的情况下开始。

**解决方案：** 一个单一、小的文件：
- 在每个 workflow 中首先读取
- 在每个重要操作后更新
- 包含累计上下文的摘要
- 启用即时的 session 恢复

</purpose>

<lifecycle>

**创建：** ROADMAP.md 创建后（init 期间）
- 引用 PROJECT.md（读取以获取当前上下文）
- 初始化空的累计上下文部分
- 设置位置为 "Phase 1 ready to plan"

**读取：** 每个 workflow 的第一步
- progress：向用户展示状态
- plan：为 planning 决策提供信息
- execute：了解当前位置
- transition：了解什么已完成

**写入：** 每个重要操作后
- execute：SUMMARY.md 创建后
  - 更新位置（phase、plan、status）
  - 记录新决策（详细信息在 PROJECT.md 中）
  - 添加阻塞/关注
- transition：phase 标记完成后
  - 更新进度条
  - 清除已解决的阻塞
  - 刷新项目引用日期

</lifecycle>

<sections>

### 项目引用
指向 PROJECT.md 获取完整上下文。包含：
- 核心价值（最重要的那一件事）
- 当前焦点（哪个 phase）
- 最后更新日期（如果过时触发重新读取）

Claude 直接读取 PROJECT.md 获取需求、约束和决策。

### 当前位置
我们现在在哪里：
- Y 个中的 Phase X — 哪个 phase
- B 个中的 Plan A — phase 内的哪个 plan
- 状态 — 当前状态
- 最近活动 — 最近发生了什么
- 进度条 — 整体完成度的视觉指示

进度计算：（已完成的 plans）/（所有 phases 的 plans 总数）× 100%

### 性能指标
追踪速度以理解执行模式：
- 总完成 plans 数
- 每个 plan 平均时长
- 按 phase 分解
- 最近趋势（改善/稳定/退化）

每次 plan 完成后更新。

### 累计上下文

**决策：** 引用 PROJECT.md 关键决策表，加上最近决策摘要以便快速访问。完整决策日志在 PROJECT.md 中。

**待处理的 Todos：** 通过 /gsd:add-todo 捕获的想法
- 待处理 todos 计数
- 引用 .planning/todos/pending/
- 如果少则简要列表，如果多则计数（例如 "5 个待处理 todos — 参见 /gsd:check-todos"）

**阻塞/关注：** 来自 "下一 Phase 就绪" 部分
- 影响未来工作的问题
- 前缀标明来源 phase
- 解决后清除

### Session 连续性
实现即时恢复：
- 上次 session 是什么时候
- 最后完成的是什么
- 是否有 .continue-here 文件可供恢复

</sections>

<size_constraint>

保持 STATE.md 在 100 行以内。

它是摘要，不是归档。如果累计上下文增长过大：
- 仅保留 3-5 个最近决策的摘要（完整日志在 PROJECT.md 中）
- 仅保留活跃的阻塞，移除已解决的

目标是 "读一次，知全局" — 如果太长，就失败了。

</size_constraint>
