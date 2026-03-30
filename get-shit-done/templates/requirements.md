# 需求模板

用于 `.planning/REQUIREMENTS.md` 的模板 — 定义 "完成" 的可勾选需求。

<template>

```markdown
# 需求：[项目名称]

**定义日期：** [date]
**核心价值：** [来自 PROJECT.md]

## v1 需求

初始发布的需求。每个映射到 roadmap phases。

### 认证

- [ ] **AUTH-01**：用户可以使用邮箱和密码注册
- [ ] **AUTH-02**：用户注册后收到邮箱验证
- [ ] **AUTH-03**：用户可以通过邮箱链接重置密码
- [ ] **AUTH-04**：用户会话在浏览器刷新后保持

### [类别 2]

- [ ] **[CAT]-01**：[需求描述]
- [ ] **[CAT]-02**：[需求描述]
- [ ] **[CAT]-03**：[需求描述]

### [类别 3]

- [ ] **[CAT]-01**：[需求描述]
- [ ] **[CAT]-02**：[需求描述]

## v2 需求

推迟到未来发布。已追踪但不在当前 roadmap 中。

### [类别]

- **[CAT]-01**：[需求描述]
- **[CAT]-02**：[需求描述]

## 超出范围

明确排除。记录以防范围蔓延。

| 功能 | 原因 |
|------|------|
| [功能] | [为何排除] |
| [功能] | [为何排除] |

## 可追溯性

哪些 phases 覆盖哪些需求。在 roadmap 创建期间更新。

| 需求 | Phase | 状态 |
|------|-------|------|
| AUTH-01 | Phase 1 | Pending |
| AUTH-02 | Phase 1 | Pending |
| AUTH-03 | Phase 1 | Pending |
| AUTH-04 | Phase 1 | Pending |
| [REQ-ID] | Phase [N] | Pending |

**覆盖：**
- v1 需求：共 [X] 个
- 已映射到 phases：[Y]
- 未映射：[Z] ⚠️

---
*需求定义日期：[date]*
*最后更新：[date] after [trigger]*
```

</template>

<guidelines>

**需求格式：**
- ID：`[CATEGORY]-[NUMBER]`（AUTH-01、CONTENT-02、SOCIAL-03）
- 描述：以用户为中心、可测试、原子化
- 勾选框：仅用于 v1 需求（v2 尚不可操作）

**类别：**
- 从 research FEATURES.md 类别派生
- 与领域惯例保持一致
- 典型：Authentication、Content、Social、Notifications、Moderation、Payments、Admin

**v1 vs v2：**
- v1：承诺的范围，将在 roadmap phases 中
- v2：已确认但推迟，不在当前 roadmap 中
- 将 v2 移到 v1 需要 roadmap 更新

**超出范围：**
- 带理由的明确排除
- 防止以后 "为什么没包含 X？"
- 来自 research 的反功能带警告属于这里

**可追溯性：**
- 初始为空，在 roadmap 创建期间填充
- 每个需求恰好映射到一个 phase
- 未映射的需求 = roadmap 差距

**状态值：**
- Pending：未开始
- In Progress：Phase 进行中
- Complete：需求已验证
- Blocked：等待外部因素

</guidelines>

<evolution>

**每个 phase 完成后：**
1. 将覆盖的需求标记为 Complete
2. 更新可追溯性状态
3. 记录任何范围变更的需求

**Roadmap 更新后：**
1. 验证所有 v1 需求仍已映射
2. 如果范围扩大则添加新需求
3. 如果范围缩小则将需求移到 v2/超出范围

**需求完成标准：**
- 需求在以下情况下为 "Complete"：
  - 功能已实现
  - 功能已验证（测试通过，手动检查完成）
  - 功能已提交

</evolution>

<example>

```markdown
# 需求：CommunityApp

**定义日期：** 2025-01-14
**核心价值：** 用户可以与兴趣相投的人分享和讨论内容

## v1 需求

### 认证

- [ ] **AUTH-01**：用户可以使用邮箱和密码注册
- [ ] **AUTH-02**：用户注册后收到邮箱验证
- [ ] **AUTH-03**：用户可以通过邮箱链接重置密码
- [ ] **AUTH-04**：用户会话在浏览器刷新后保持

### 个人资料

- [ ] **PROF-01**：用户可以创建带显示名的个人资料
- [ ] **PROF-02**：用户可以上传头像图片
- [ ] **PROF-03**：用户可以编写简介（最多 500 字符）
- [ ] **PROF-04**：用户可以查看其他用户的个人资料

### 内容

- [ ] **CONT-01**：用户可以创建文本帖子
- [ ] **CONT-02**：用户可以上传图片与帖子一起
- [ ] **CONT-03**：用户可以编辑自己的帖子
- [ ] **CONT-04**：用户可以删除自己的帖子
- [ ] **CONT-05**：用户可以查看帖子 feed

### 社交

- [ ] **SOCL-01**：用户可以关注其他用户
- [ ] **SOCL-02**：用户可以取消关注用户
- [ ] **SOCL-03**：用户可以点赞帖子
- [ ] **SOCL-04**：用户可以评论帖子
- [ ] **SOCL-05**：用户可以查看活动 feed（关注用户的帖子）

## v2 需求

### 通知

- **NOTF-01**：用户收到应用内通知
- **NOTF-02**：用户收到新关注者的邮箱通知
- **NOTF-03**：用户收到自己帖子评论的邮箱通知
- **NOTF-04**：用户可以配置通知偏好

### 审核

- **MODR-01**：用户可以举报内容
- **MODR-02**：用户可以屏蔽其他用户
- **MODR-03**：管理员可以查看被举报内容
- **MODR-04**：管理员可以移除内容
- **MODR-05**：管理员可以封禁用户

## 超出范围

| 功能 | 原因 |
|------|------|
| 实时聊天 | 高复杂度，不是社区核心价值 |
| 视频帖子 | 存储/带宽成本，推迟到 v2+ |
| OAuth 登录 | 邮箱/密码对 v1 足够 |
| 移动应用 | Web 优先，移动端后做 |

## 可追溯性

| 需求 | Phase | 状态 |
|------|-------|------|
| AUTH-01 | Phase 1 | Pending |
| AUTH-02 | Phase 1 | Pending |
| AUTH-03 | Phase 1 | Pending |
| AUTH-04 | Phase 1 | Pending |
| PROF-01 | Phase 2 | Pending |
| PROF-02 | Phase 2 | Pending |
| PROF-03 | Phase 2 | Pending |
| PROF-04 | Phase 2 | Pending |
| CONT-01 | Phase 3 | Pending |
| CONT-02 | Phase 3 | Pending |
| CONT-03 | Phase 3 | Pending |
| CONT-04 | Phase 3 | Pending |
| CONT-05 | Phase 3 | Pending |
| SOCL-01 | Phase 4 | Pending |
| SOCL-02 | Phase 4 | Pending |
| SOCL-03 | Phase 4 | Pending |
| SOCL-04 | Phase 4 | Pending |
| SOCL-05 | Phase 4 | Pending |

**覆盖：**
- v1 需求：共 18 个
- 已映射到 phases：18
- 未映射：0 ✓

---
*需求定义日期：2025-01-14*
*最后更新：2025-01-14 after initial definition*
```

</example>
