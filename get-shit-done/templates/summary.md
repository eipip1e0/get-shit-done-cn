# Summary 模板

用于 `.planning/phases/XX-name/{phase}-{plan}-SUMMARY.md` 的模板 — phase 完成文档。

---

## 文件模板

```markdown
---
phase: XX-name
plan: YY
subsystem: [主要类别：auth, payments, ui, api, database, infra, testing 等]
tags: [可搜索的技术：jwt, stripe, react, postgres, prisma]

# 依赖图
requires:
  - phase: [此 phase 依赖的先前 phase]
    provides: [该 phase 构建的此 phase 使用的内容]
provides:
  - [此 phase 构建/交付内容的列表]
affects: [需要此上下文的 phase 名称或关键词列表]

# 技术追踪
tech-stack:
  added: [此 phase 添加的库/工具]
  patterns: [建立的架构/代码模式]

key-files:
  created: [创建的重要文件]
  modified: [修改的重要文件]

key-decisions:
  - "决策 1"
  - "决策 2"

patterns-established:
  - "模式 1：描述"
  - "模式 2：描述"

requirements-completed: []  # 必需 — 复制此 plan 的 `requirements` frontmatter 字段中的所有 requirement IDs。

# 指标
duration: Xmin
completed: YYYY-MM-DD
---

# Phase [X]: [名称] Summary

**[描述结果的实质性一行 — 不是 "phase 完成" 或 "implementation 结束"]**

## 性能

- **时长：** [time]（例如 23 分钟、1h 15m）
- **开始：** [ISO 时间戳]
- **完成：** [ISO 时间戳]
- **Tasks：** [完成数量]
- **修改文件：** [count]

## 成就
- [最重要的成果]
- [第二个关键成就]
- [第三个（如适用）]

## Task Commits

每个 task 都以原子方式提交：

1. **Task 1: [task 名称]** - `abc123f` (feat/fix/test/refactor)
2. **Task 2: [task 名称]** - `def456g` (feat/fix/test/refactor)
3. **Task 3: [task 名称]** - `hij789k` (feat/fix/test/refactor)

**Plan 元数据：** `lmn012o` (docs: complete plan)

_注意：TDD tasks 可能有多个 commits（test → feat → refactor）_

## 创建/修改的文件
- `path/to/file.ts` - 它做什么
- `path/to/another.ts` - 它做什么

## 做出的决策
[关键决策及简要理由，或 "无 - 按计划执行"]

## 偏离 Plan

[如无偏离：「无 - plan 完全按计划执行」]

[如有偏离：]

### 自动修复的问题

**1. [规则 X - 类别] 简要描述**
- **发现于：** Task [N] ([task 名称])
- **问题：** [什么不对]
- **修复：** [做了什么]
- **修改的文件：** [文件路径]
- **验证：** [如何验证]
- **提交于：** [hash]（作为 task commit 的一部分）

[... 对每个自动修复重复 ...]

---

**总偏离：** [N] 个自动修复（按规则分类）
**对 plan 的影响：** [简要评估 — 例如 "所有自动修复对正确性/安全性都是必要的。无范围蔓延。"]

## 遇到的问题
[问题及其解决方案，或 "无"]

[注意："偏离 Plan" 记录通过偏离规则自动处理的计划外工作。"遇到的问题" 记录计划工作期间需要解决问题的问题。]

## 需要的 User Setup

[如果生成了 USER-SETUP.md：]
**外部服务需要手动配置。** 参见 [{phase}-USER-SETUP.md](./{phase}-USER-SETUP.md) 获取：
- 要添加的环境变量
- Dashboard 配置步骤
- 验证命令

[如果没有 USER-SETUP.md：]
无 — 不需要外部服务配置。

## 下一 Phase 就绪
[为下一 phase 准备了什么]
[任何阻塞或关注]

---
*Phase: XX-name*
*完成日期: [date]*
```

<frontmatter_guidance>
**目的：** 通过依赖图启用自动上下文组装。Frontmatter 使 summary 元数据机器可读，以便 plan-phase 可以快速扫描所有 summaries 并根据依赖关系选择相关的。

**快速扫描：** Frontmatter 是前约 25 行，在所有 summaries 中扫描成本低，无需读取完整内容。

**依赖图：** `requires`/`provides`/`affects` 在 phases 之间创建显式链接，启用传递闭包以进行上下文选择。

**子系统：** 主要分类（auth, payments, ui, api, database, infra, testing）用于检测相关 phases。

**标签：** 可搜索的技术关键词（库、框架、工具）用于技术栈感知。

**关键文件：** PLAN.md 中 @context 引用的重要文件。

**模式：** 未来 phases 应维护的已建立约定。

**填充：** Frontmatter 在 execute-plan.md 中的 summary 创建期间填充。参见 `<step name="create_summary">` 获取逐字段指导。
</frontmatter_guidance>

<one_liner_rules>
一行描述必须是实质性的：

**好的：**
- "使用 jose 库的 JWT auth 带 refresh rotation"
- "包含 User、Session 和 Product models 的 Prisma schema"
- "通过 Server-Sent Events 的实时指标 Dashboard"

**不好的：**
- "Phase 完成"
- "已实现认证"
- "基础完成"
- "所有 tasks 完成"

一行描述应告诉别人实际发布了什么。
</one_liner_rules>

<example>
```markdown
# Phase 1: Foundation Summary

**使用 jose 库的 JWT auth 带 refresh rotation，Prisma User model 和受保护的 API middleware**

## 性能

- **时长：** 28 分钟
- **开始：** 2025-01-15T14:22:10Z
- **完成：** 2025-01-15T14:50:33Z
- **Tasks：** 5
- **修改文件：** 8

## 成就
- 带邮箱/密码认证的 User model
- 带 httpOnly JWT cookies 的登录/登出 endpoints
- 检查 token 有效性的受保护路由 middleware
- 每次请求的 refresh token rotation

## 创建/修改的文件
- `prisma/schema.prisma` - User 和 Session models
- `src/app/api/auth/login/route.ts` - 登录 endpoint
- `src/app/api/auth/logout/route.ts` - 登出 endpoint
- `src/middleware.ts` - 受保护路由检查
- `src/lib/auth.ts` - 使用 jose 的 JWT helpers

## 做出的决策
- 使用 jose 而非 jsonwebtoken（ESM 原生、Edge 兼容）
- 15 分钟 access tokens + 7 天 refresh tokens
- 在数据库中存储 refresh tokens 以便吊销

## 偏离 Plan

### 自动修复的问题

**1. [规则 2 - 缺少关键] 添加了 bcrypt 密码哈希**
- **发现于：** Task 2（登录 endpoint 实现）
- **问题：** Plan 未指定密码哈希 — 存储明文是关键安全缺陷
- **修复：** 在注册时添加 bcrypt 哈希，在登录时比较，salt rounds 10
- **修改的文件：** src/app/api/auth/login/route.ts, src/lib/auth.ts
- **验证：** 密码哈希测试通过，永不存储明文
- **提交于：** abc123f（Task 2 commit）

**2. [规则 3 - 阻塞] 安装了缺失的 jose 依赖**
- **发现于：** Task 4（JWT token 生成）
- **问题：** jose 包不在 package.json 中，导入失败
- **修复：** 运行 `npm install jose`
- **修改的文件：** package.json, package-lock.json
- **验证：** 导入成功，构建通过
- **提交于：** def456g（Task 4 commit）

---

**总偏离：** 2 个自动修复（1 个缺少关键，1 个阻塞）
**对 plan 的影响：** 两个自动修复对安全性和功能性都是必要的。无范围蔓延。

## 遇到的问题
- jsonwebtoken CommonJS 导入在 Edge 运行时失败 — 切换到 jose（计划中的库变更，按预期工作）

## 下一 Phase 就绪
- Auth 基础完成，准备好进行功能开发
- 公开发布前需要用户注册 endpoint

---
*Phase: 01-foundation*
*完成日期：2025-01-15*
```
</example>

<guidelines>
**Frontmatter：** 强制 — 完成所有字段。启用未来 planning 的自动上下文组装。

**一行描述：** 必须是实质性的。"使用 jose 库的 JWT auth 带 refresh rotation" 而非 "已实现认证"。

**决策部分：**
- 执行期间做出的关键决策及理由
- 提取到 STATE.md 累计上下文
- 如果没有偏离使用 "无 - 按计划执行"

**创建后：** STATE.md 用位置、决策、问题更新。
</guidelines>
