# Roadmap 模板

用于 `.planning/ROADMAP.md` 的模板。

## 初始 Roadmap（v1.0 Greenfield）

```markdown
# Roadmap：[项目名称]

## 概述

[一段话描述从开始到结束的旅程]

## Phases

**Phase 编号：**
- 整数 phases（1, 2, 3）：已规划的 milestone 工作
- 小数 phases（2.1, 2.2）：紧急插入（标记为 INSERTED）

小数 phases 按数字顺序出现在其周围的整数之间。

- [ ] **Phase 1: [名称]** - [一行描述]
- [ ] **Phase 2: [名称]** - [一行描述]
- [ ] **Phase 3: [名称]** - [一行描述]
- [ ] **Phase 4: [名称]** - [一行描述]

## Phase 详细信息

### Phase 1: [名称]
**目标**: [此 phase 交付什么]
**依赖**: 无（第一个 phase）
**需求**: [REQ-01, REQ-02, REQ-03]  <!-- 方括号可选，解析器处理两种格式 -->
**成功标准**（什么必须为 TRUE）：
  1. [用户视角的可观察行为]
  2. [用户视角的可观察行为]
  3. [用户视角的可观察行为]
**Plans**: [plan 数量，例如"3 plans"或"TBD"]

Plans:
- [ ] 01-01: [第一个 plan 的简要描述]
- [ ] 01-02: [第二个 plan 的简要描述]
- [ ] 01-03: [第三个 plan 的简要描述]

### Phase 2: [名称]
**目标**: [此 phase 交付什么]
**依赖**: Phase 1
**需求**: [REQ-04, REQ-05]
**成功标准**（什么必须为 TRUE）：
  1. [用户视角的可观察行为]
  2. [用户视角的可观察行为]
**Plans**: [plan 数量]

Plans:
- [ ] 02-01: [简要描述]
- [ ] 02-02: [简要描述]

### Phase 2.1: 紧急修复 (INSERTED)
**目标**: [插入在 phases 之间的紧急工作]
**依赖**: Phase 2
**成功标准**（什么必须为 TRUE）：
  1. [修复实现什么]
**Plans**: 1 plan

Plans:
- [ ] 02.1-01: [描述]

### Phase 3: [名称]
**目标**: [此 phase 交付什么]
**依赖**: Phase 2
**需求**: [REQ-06, REQ-07, REQ-08]
**成功标准**（什么必须为 TRUE）：
  1. [用户视角的可观察行为]
  2. [用户视角的可观察行为]
  3. [用户视角的可观察行为]
**Plans**: [plan 数量]

Plans:
- [ ] 03-01: [简要描述]
- [ ] 03-02: [简要描述]

### Phase 4: [名称]
**目标**: [此 phase 交付什么]
**依赖**: Phase 3
**需求**: [REQ-09, REQ-10]
**成功标准**（什么必须为 TRUE）：
  1. [用户视角的可观察行为]
  2. [用户视角的可观察行为]
**Plans**: [plan 数量]

Plans:
- [ ] 04-01: [简要描述]

## 进度

**执行顺序：**
Phases 按数字顺序执行：2 -> 2.1 -> 2.2 -> 3 -> 3.1 -> 4

| Phase | Plans 完成 | 状态 | 完成时间 |
|-------|----------------|--------|-----------|
| 1. [名称] | 0/3 | 未开始 | - |
| 2. [名称] | 0/2 | 未开始 | - |
| 3. [名称] | 0/2 | 未开始 | - |
| 4. [名称] | 0/1 | 未开始 | - |
```

<guidelines>
**初始 planning（v1.0）：**
- Phase 数量取决于粒度设置（粗略：3-5，标准：5-8，细致：8-12）
- 每个 phase 交付连贯的内容
- Phases 可以有 1+ 个 plans（如 >3 个 tasks 或多个子系统则拆分）
- Plans 使用命名：{phase}-{plan}-PLAN.md（例如 01-02-PLAN.md）
- 无时间估算（这不是企业 PM）
- 进度表由 execute workflow 更新
- Plan 数量初始可为"TBD"，在 planning 期间细化

**成功标准：**
- 每个 phase 2-5 个可观察行为（用户视角）
- 在 roadmap 创建时对照需求交叉检查
- 下行流向 plan-phase 中的 `must_haves`
- 由 verify-phase 在执行后验证
- 格式："用户可以 [操作]"或"[东西] 可用/存在"

**Milestones 发布后：**
- 在 `<details>` 标签中折叠已完成的 milestones
- 为即将到来的工作添加新的 milestone 章节
- 保持连续的 phase 编号（永远不要从 01 重新开始）
</guidelines>

<status_values>
- `未开始` -- 尚未开始
- `进行中` -- 当前正在工作
- `完成` -- 已完成（添加完成日期）
- `推迟` -- 推到以后（附原因）
</status_values>

## 按 Milestone 分组的 Roadmap（v1.0 发布后）

完成第一个 milestone 后，用 milestone 分组重新组织：

```markdown
# Roadmap：[项目名称]

## Milestones

- ✅ **v1.0 MVP** - Phases 1-4（已发布 YYYY-MM-DD）
- 🚧 **v1.1 [名称]** - Phases 5-6（进行中）
- 📋 **v2.0 [名称]** - Phases 7-10（已规划）

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-4) - 已发布 YYYY-MM-DD</summary>

### Phase 1: [名称]
**目标**: [此 phase 交付什么]
**Plans**: 3 plans

Plans:
- [x] 01-01: [简要描述]
- [x] 01-02: [简要描述]
- [x] 01-03: [简要描述]

[... 剩余 v1.0 phases ...]

</details>

### 🚧 v1.1 [名称]（进行中）

**Milestone 目标：** [v1.1 交付什么]

#### Phase 5: [名称]
**目标**: [此 phase 交付什么]
**依赖**: Phase 4
**Plans**: 2 plans

Plans:
- [ ] 05-01: [简要描述]
- [ ] 05-02: [简要描述]

[... 剩余 v1.1 phases ...]

### 📋 v2.0 [名称]（已规划）

**Milestone 目标：** [v2.0 交付什么]

[... v2.0 phases ...]

## 进度

| Phase | Milestone | Plans 完成 | 状态 | 完成时间 |
|-------|-----------|----------------|--------|-----------|
| 1. 基础 | v1.0 | 3/3 | 完成 | YYYY-MM-DD |
| 2. 功能 | v1.0 | 2/2 | 完成 | YYYY-MM-DD |
| 5. 安全 | v1.1 | 0/2 | 未开始 | - |
```

**说明：**
- Milestone emoji：✅ 已发布，🚧 进行中，📋 已规划
- 已完成的 milestones 在 `<details>` 中折叠以提高可读性
- 当前/未来的 milestones 展开
- 连续的 phase 编号（01-99）
- 进度表包含 milestone 列
