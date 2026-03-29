# Phase Context 模板

用于 `.planning/phases/XX-name/{phase_num}-CONTEXT.md` 的模板 — 记录 phase 的实现决策。

**目的：** 记录下游 agents 需要的决策。Researcher 使用它来知道要调查什么。Planner 使用它来知道哪些选择是锁定的、哪些是灵活的。

**关键原则：** 分类不是预定义的。它们从本 phase 实际讨论的内容中产生。CLI phase 有 CLI 相关的部分，UI phase 有 UI 相关的部分。

**下游消费者：**
- `gsd-phase-researcher` — 读取决策以聚焦调查（例如，"card layout" → 调查 card 组件模式）
- `gsd-planner` — 读取决策以创建具体任务（例如，"infinite scroll" → 任务包含虚拟化）

---

## 文件模板

```markdown
# Phase [X]: [名称] - Context

**收集日期：** [date]
**状态：** 准备就绪，可供规划

<domain>
## Phase 边界

[清晰描述本 phase 交付什么 — 范围锚点。来自 ROADMAP.md，固定不变。讨论在此边界内澄清实现。]

</domain>

<decisions>
## 实现决策

### [讨论的区域 1]
- **D-01：** [做出的具体决策]
- **D-02：** [另一决策（如适用）]

### [讨论的区域 2]
- **D-03：** [做出的具体决策]

### [讨论的区域 3]
- **D-04：** [做出的具体决策]

### Claude 自行决定
[用户明确说 "你决定" 的领域 — Claude 在 planning/implementation 期间有灵活性]

</decisions>

<specifics>
## 具体想法

[讨论中的任何特定引用、示例或 "我想要像 X 那样" 的时刻。产品引用、特定行为、交互模式。]

[如果没有：「没有具体要求 — 对标准方案持开放态度」]

</specifics>

<canonical_refs>
## 规范引用

**下游 agents 在 planning 或 implementing 之前必须阅读这些。**

[列出定义本 phase 需求或约束的每个 spec、ADR、feature doc 或 design doc。使用完整相对路径以便 agents 可以直接读取。当 phase 有多个关注点时按主题分组。]

### [主题区域 1]
- `path/to/spec-or-adr.md` — [此文档决定/定义的与本 phase 相关的内容]
- `path/to/doc.md` §N — [具体章节及其覆盖内容]

### [主题区域 2]
- `path/to/feature-doc.md` — [此文档定义的功能]

[如果项目没有外部 spec：「没有外部 spec — 需求完全在上述决策中捕获」]

</canonical_refs>

<code_context>
## 现有代码洞察

### 可复用资产
- [组件/hook/工具]：[如何在本 phase 中使用]

### 已建立的模式
- [模式]：[如何约束/支持本 phase]

### 集成点
- [新代码连接到现有系统的位置]

</code_context>

<deferred>
## 延迟的想法

[讨论中出现但属于其他 phase 的想法。在此捕获以免丢失，但明确不在本 phase 范围内。]

[如果没有：「无 — 讨论保持在 phase 范围内」]

</deferred>

---

*Phase: XX-name*
*Context 收集日期: [date]*
```

<good_examples>

**示例 1：视觉功能（帖子 Feed）**

```markdown
# Phase 3: Post Feed - Context

**收集日期：** 2025-01-20
**状态：** 准备就绪，可供规划

<domain>
## Phase 边界

在可滚动的 feed 中显示来自关注用户的帖子。用户可以查看帖子并查看互动计数。创建帖子和交互是单独的 phase。

</domain>

<decisions>
## 实现决策

### 布局风格
- 基于卡片的布局，不是时间线或列表
- 每张卡片显示：作者头像、名称、时间戳、完整帖子内容、反应计数
- 卡片有微妙的阴影、圆角 — 现代感

### 加载行为
- 无限滚动，非分页
- 移动端下拉刷新
- 顶部新帖子指示器（"3 条新帖子"）而非自动插入

### 空状态
- 友好的插图 + "关注的人才能看到帖子"
- 根据兴趣推荐 3-5 个可关注的账户

### Claude 自行决定
- 加载骨架设计
- 精确的间距和排版
- 错误状态处理

</decisions>

<canonical_refs>
## 规范引用

### Feed 显示
- `docs/features/social-feed.md` — Feed 需求、帖子卡片字段、互动显示规则
- `docs/decisions/adr-012-infinite-scroll.md` — 滚动策略决策、虚拟化需求

### 空状态
- `docs/design/empty-states.md` — 空状态模式、插图指南

</canonical_refs>

<specifics>
## 具体想法

- "我喜欢 Twitter 显示新帖子指示器的方式，不打断滚动位置"
- 卡片应该像 Linear 的 issue 卡片那样 — 干净、不杂乱

</specifics>

<deferred>
## 延迟的想法

- 评论帖子 — Phase 5
- 收藏帖子 — 添加到 backlog

</deferred>

---

*Phase: 03-post-feed*
*Context 收集日期: 2025-01-20*
```

**示例 2：CLI 工具（数据库备份）**

```markdown
# Phase 2: Backup Command - Context

**收集日期：** 2025-01-20
**状态：** 准备就绪，可供规划

<domain>
## Phase 边界

CLI 命令将数据库备份到本地文件或 S3。支持全量和增量备份。还原命令是单独的 phase。

</domain>

<decisions>
## 实现决策

### 输出格式
- JSON 供程序使用，表格格式供人类使用
- 默认为表格，--json 标志用于 JSON
- 详细模式（-v）显示进度，默认静默

### 标志设计
- 常用选项的短标志：-o（输出）、-v（详细）、-f（强制）
- 清晰的长标志：--incremental、--compress、--encrypt
- 必需：数据库连接字符串（位置参数或 --db）

### 错误恢复
- 网络故障时重试 3 次，然后以清晰消息失败
- --no-retry 标志快速失败
- 失败时删除部分备份（无损坏文件）

### Claude 自行决定
- 精确的进度条实现
- 压缩算法选择
- 临时文件处理

</decisions>

<canonical_refs>
## 规范引用

### 备份 CLI
- `docs/features/backup-restore.md` — 备份需求、支持的后端、加密 spec
- `docs/decisions/adr-007-cli-conventions.md` — 标志命名、退出码、输出格式标准

</canonical_refs>

<specifics>
## 具体想法

- "我希望它像 pg_dump — 数据库人员熟悉"
- 应该在 CI pipeline 中工作（退出码、无交互式提示）

</specifics>

<deferred>
## 延迟的想法

- 定时备份 — 单独的 phase
- 备份轮换/保留 — 添加到 backlog

</deferred>

---

*Phase: 02-backup-command*
*Context 收集日期: 2025-01-20*
```

**示例 3：组织任务（照片库）**

```markdown
# Phase 1: Photo Organization - Context

**收集日期：** 2025-01-20
**状态：** 准备就绪，可供规划

<domain>
## Phase 边界

将现有照片库组织到结构化文件夹中。处理重复项并应用一致的命名。标记和搜索是单独的 phase。

</domain>

<decisions>
## 实现决策

### 分组标准
- 按年份、然后按月份主分组
- 通过时间聚类检测事件（2 小时内的照片 = 同一事件）
- 事件文件夹以日期 + 位置（如有）命名

### 重复处理
- 保留最高分辨率版本
- 将重复项移动到 _duplicates 文件夹（不删除）
- 记录所有重复决策以供审查

### 命名规范
- 格式：YYYY-MM-DD_HH-MM-SS_原始名称.ext
- 保留原始文件名作为后缀以方便搜索
- 使用递增后缀处理名称冲突

### Claude 自行决定
- 精确的聚类算法
- 如何处理没有 EXIF 数据的照片
- 文件夹 emoji 使用

</decisions>

<canonical_refs>
## 规范引用

### 组织规则
- `docs/features/photo-organization.md` — 分组规则、重复策略、命名 spec
- `docs/decisions/adr-003-exif-handling.md` — EXIF 提取策略、缺失元数据的回退方案

</canonical_refs>

<specifics>
## 具体想法

- "我希望能够大致按拍摄时间找到照片"
- 不删除任何东西 — 最坏情况移动到审查文件夹

</specifics>

<deferred>
## 延迟的想法

- 人脸检测分组 — 未来 phase
- 云同步 — 目前不在范围内

</deferred>

---

*Phase: 01-photo-organization*
*Context 收集日期: 2025-01-20*
```

</good_examples>

<guidelines>
**此模板为下游 agents 捕获决策。**

输出应回答：「researcher 需要调查什么？对 planner 来说哪些选择是锁定的？」

**好的内容（具体决策）：**
- "基于卡片的布局，不是时间线"
- "网络故障时重试 3 次，然后失败"
- "按年份分组，然后按月份"
- "JSON 供程序使用，表格供人类使用"

**不好的内容（过于模糊）：**
- "应该感觉现代和干净"
- "好的用户体验"
- "快速且响应灵敏"
- "易于使用"

**创建后：**
- 文件位于 phase 目录：`.planning/phases/XX-name/{phase_num}-CONTEXT.md`
- `gsd-phase-researcher` 使用决策聚焦调查，并读取 canonical_refs 以知道要研究哪些文档
- `gsd-planner` 使用决策 + 研究结果创建可执行任务，并读取 canonical_refs 以验证一致性
- 下游 agents 不应需要再次询问用户已捕获的决策

**关键 — 规范引用：**
- `<canonical_refs>` 部分是强制的。每个 CONTEXT.md 必须有一个。
- 如果你的项目有外部 spec、ADR 或 design doc，按主题分组列出完整相对路径
- 如果 ROADMAP.md 每个 phase 列出了 `Canonical refs:`，提取并展开它们
- 决策中散落的行内引用如 "see ADR-019" 对下游 agents 无用 — 他们需要在专门的部分中获取完整路径和章节引用
- 如果没有外部 spec，明确说明 — 不要静默省略该部分
</guidelines>
