# 验证报告模板

用于 `.planning/phases/XX-name/{phase_num}-VERIFICATION.md` 的模板 — phase 目标验证结果。

---

## 文件模板

```markdown
---
phase: XX-name
verified: YYYY-MM-DDTHH:MM:SSZ
status: passed | gaps_found | human_needed
score: N/M must-haves 已验证
---

# Phase {X}: {Name} 验证报告

**Phase 目标：** {来自 ROADMAP.md 的目标}
**验证时间：** {timestamp}
**状态：** {passed | gaps_found | human_needed}

## 目标达成

### 可观察的 Truths

| # | Truth | 状态 | 证据 |
|---|-------|------|------|
| 1 | {来自 must_haves 的 truth} | ✓ 已验证 | {确认它的内容} |
| 2 | {来自 must_haves 的 truth} | ✗ 失败 | {什么不对} |
| 3 | {来自 must_haves 的 truth} | ? 不确定 | {为何无法验证} |

**得分：** {M} 个中 {N} 个 truths 已验证

### 必需的 Artifacts

| Artifact | 预期 | 状态 | 详情 |
|----------|------|------|------|
| `src/components/Chat.tsx` | 消息列表组件 | ✓ 存在 + 实质性 | 导出 ChatList，渲染 Message[]，无桩文件 |
| `src/app/api/chat/route.ts` | 消息 CRUD | ✗ 桩文件 | 文件存在但 POST 返回占位符 |
| `prisma/schema.prisma` | Message model | ✓ 存在 + 实质性 | 定义了所有字段的 model |

**Artifacts：** {M} 个中 {N} 个已验证

### 关键连接验证

| 从 | 到 | 通过 | 状态 | 详情 |
|----|----|----|------|------|
| Chat.tsx | /api/chat | fetch in useEffect | ✓ 已连接 | 第 23 行：带响应处理的 `fetch('/api/chat')` |
| ChatInput | /api/chat POST | onSubmit handler | ✗ 未连接 | onSubmit 仅调用 console.log |
| /api/chat POST | 数据库 | prisma.message.create | ✗ 未连接 | 返回硬编码响应，无 DB 调用 |

**连接：** {M} 个中 {N} 个连接已验证

## 需求覆盖

| 需求 | 状态 | 阻塞问题 |
|------|------|---------|
| {REQ-01}：{描述} | ✓ 满足 | - |
| {REQ-02}：{描述} | ✗ 阻塞 | API route 是桩文件 |
| {REQ-03}：{描述} | ? 需要人工 | 无法程序化验证 WebSocket |

**覆盖：** {M} 个中 {N} 个需求满足

## 发现的反模式

| 文件 | 行 | 模式 | 严重性 | 影响 |
|------|---|------|--------|------|
| src/app/api/chat/route.ts | 12 | `// TODO: implement` | ⚠️ 警告 | 表示未完成 |
| src/components/Chat.tsx | 45 | `return <div>Placeholder</div>` | 🛑 阻塞 | 不渲染任何内容 |
| src/hooks/useChat.ts | - | 文件缺失 | 🛑 阻塞 | 预期的 hook 不存在 |

**反模式：** 发现 {N} 个（{blockers} 个阻塞，{warnings} 个警告）

## 需要人工验证

{如果不需要人工验证：}
无 — 所有可验证项已程序化检查。

{如果需要人工验证：}

### 1. {测试名称}
**测试：** {做什么}
**预期：** {应该发生什么}
**为何需要人工：** {为何无法程序化验证}

### 2. {测试名称}
**测试：** {做什么}
**预期：** {应该发生什么}
**为何需要人工：** {为何无法程序化验证}

## Gaps 汇总

{如果无 gaps：}
**未发现 gaps。** Phase 目标达成。准备继续。

{如果发现 gaps：}

### 关键 Gaps（阻塞进度）

1. **{Gap 名称}**
   - 缺失：{缺少什么}
   - 影响：{为何这阻塞目标}
   - 修复：{需要做什么}

2. **{Gap 名称}**
   - 缺失：{缺少什么}
   - 影响：{为何这阻塞目标}
   - 修复：{需要做什么}

### 非关键 Gaps（可推迟）

1. **{Gap 名称}**
   - 问题：{什么不对}
   - 影响：{有限影响因为...}
   - 推荐：{现在修复还是推迟}

## 推荐的修复 Plans

{如果发现 gaps，生成修复 plan 推荐：}

### {phase}-{next}-PLAN.md：{修复名称}

**目标：** {这修复什么}

**Tasks：**
1. {修复 gap 1 的 task}
2. {修复 gap 2 的 task}
3. {验证 task}

**预估范围：** {小 / 中}

---

### {phase}-{next+1}-PLAN.md：{修复名称}

**目标：** {这修复什么}

**Tasks：**
1. {Task}
2. {Task}

**预估范围：** {小 / 中}

---

## 验证元数据

**验证方法：** 目标逆向（从 phase 目标派生）
**Must-haves 来源：** {PLAN.md frontmatter | 从 ROADMAP.md 目标派生}
**自动化检查：** {N} 个通过，{M} 个失败
**需要人工检查：** {N}
**总验证时间：** {duration}

---
*验证时间：{timestamp}*
*验证者：Claude (subagent)*
```

---

## 指南

**状态值：**
- `passed` — 所有 must-haves 已验证，无阻塞
- `gaps_found` — 发现一个或多个关键 gaps
- `human_needed` — 自动化检查通过但需要人工验证

**证据类型：**
- EXISTS：「文件在路径，导出 X」
- SUBSTANTIVE：「N 行，有模式 X, Y, Z」
- WIRED：「第 N 行：连接 A 到 B 的代码」
- FAILED：「因为 X 缺失」或「因为 Y 是桩文件」

**严重性级别：**
- 🛑 阻塞：阻止目标达成，必须修复
- ⚠️ 警告：表示未完成但不阻塞
- ℹ️ 信息：值得注意但不成问题

**修复 plan 生成：**
- 仅在 gaps_found 时生成
- 将相关修复分组到单个 plan 中
- 每个 plan 保持 2-3 个 tasks
- 每个 plan 包含验证 task
