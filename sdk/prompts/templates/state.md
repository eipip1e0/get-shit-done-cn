# State 模板

用于 `.planning/STATE.md` 的模板 -- 项目的活跃记忆。

---

## 文件模板

```markdown
# 项目状态

## 项目参考

参见：.planning/PROJECT.md（更新于 [日期]）

**核心价值：** [来自 PROJECT.md 核心价值章节的一句话]
**当前关注点：** [当前 phase 名称]

## 当前位置

Phase：[Y] 个中的第 [X] 个（[Phase 名称]）
Plan：当前 phase 中 [B] 个中的第 [A] 个
状态：[准备 planning / Planning / 准备执行 / 进行中 / Phase 完成]
最后活动：[YYYY-MM-DD] -- [发生了什么]

进度：[░░░░░░░░░░] 0%

## 性能指标

**速度：**
- 已完成的 plans 总数：[N]
- 平均时长：[X] 分钟
- 总执行时间：[X.X] 小时

**按 Phase：**

| Phase | Plans | 总计 | 平均/Plan |
|-------|-------|-------|----------|
| - | - | - | - |

**近期趋势：**
- 最近 5 个 plans：[时长]
- 趋势：[改善 / 稳定 / 恶化]

*每次 plan 完成后更新*

## 累积上下文

### 决策

决策记录在 PROJECT.md 关键决策表中。
影响当前工作的近期决策：

- [Phase X]：[决策摘要]
- [Phase Y]：[决策摘要]

### 待处理 Todos

[会话期间捕获的待处理想法]

暂无。

### 阻塞项/关注点

[影响未来工作的问题]

暂无。

## 会话连续性

最后会话：[YYYY-MM-DD HH:MM]
停止于：[最后完成动作的描述]
恢复文件：[.continue-here*.md 的路径，如不存在则为"无"]
```

<purpose>

STATE.md 是跨越所有 phases 和会话的项目短期记忆。

**它解决的问题：** 信息被记录在 summaries、issues 和 decisions 中，但没有被系统性地消费。会话开始时缺乏上下文。

**解决方案：** 一个单一的、小的文件，它：
- 在每个 workflow 中首先被读取
- 在每个重要操作后更新
- 包含累积上下文的摘要
- 支持即时会话恢复

</purpose>

<lifecycle>

**创建：** 在 ROADMAP.md 创建后（init 期间）
- 引用 PROJECT.md（读取它以获取当前上下文）
- 初始化空的累积上下文章节
- 将位置设置为"Phase 1 准备 planning"

**读取：** 每个 workflow 的第一步
- progress：向用户展示当前状态
- plan：为 planning 决策提供信息
- execute：知道当前位置
- transition：知道什么已完成

**写入：** 每个重要操作后
- execute：在 SUMMARY.md 创建后
  - 更新位置（phase、plan、状态）
  - 注意新决策（详细信息在 PROJECT.md 中）
  - 添加阻塞项/关注点
- transition：在 phase 标记完成后
  - 更新进度条
  - 清除已解决的阻塞项
  - 刷新项目参考日期

</lifecycle>

<sections>

### 项目参考
指向 PROJECT.md 以获取完整上下文。包括：
- 核心价值（最重要的那件事）
- 当前关注点（哪个 phase）
- 最后更新日期（如过时则触发重新读取）

Claude 直接读取 PROJECT.md 以获取需求、约束和决策。

### 当前位置
我们现在在哪里：
- Phase X of Y -- 哪个 phase
- Plan A of B -- phase 中的哪个 plan
- 状态 -- 当前状态
- 最后活动 -- 最近发生了什么
- 进度条 -- 整体完成的视觉指示

进度计算：（已完成的 plans）/（所有 phases 的总 plans）x 100%

### 性能指标
跟踪速度以理解执行模式：
- 已完成的 plans 总数
- 每个 plan 的平均时长
- 按 phase 分解
- 近期趋势（改善/稳定/恶化）

每次 plan 完成后更新。

### 累积上下文

**决策：** 引用 PROJECT.md 关键决策表，加上近期决策摘要以便快速访问。完整的决策日志在 PROJECT.md 中。

**待处理 Todos：** 会话期间捕获的想法。
- 待处理 todos 数量
- 少量时简要列出，大量时仅显示数量

**阻塞项/关注点：** 来自"下一 Phase 就绪"章节
- 影响未来工作的问题
- 以来源 phase 为前缀
- 解决时清除

### 会话连续性
支持即时恢复：
- 最后会话时间
- 最后完成的内容
- 是否有 .continue-here 文件可以恢复

</sections>

<size_constraint>

保持 STATE.md 在 100 行以下。

它是摘要，不是档案。如果累积上下文增长过大：
- 仅保留最近 3-5 个决策的摘要（完整日志在 PROJECT.md 中）
- 仅保留活跃的阻塞项，移除已解决的

目标是"读一次，知道我们在哪" -- 如果太长，就失败了。

</size_constraint>
