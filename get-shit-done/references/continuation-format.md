# 续接格式

完成 command 或 workflow 后展示下一步的标准格式。

## 核心结构

```
---

## ▶ 下一步

**{标识符}: {名称}** — {单行描述}

`{可复制粘贴的 command}`

<sub>先 `/clear` → 清空上下文窗口</sub>

---

**也可选择：**
- `{备选方案 1}` — 描述
- `{备选方案 2}` — 描述

---
```

## 格式规则

1. **始终展示它是什么** — 名称 + 描述，绝不仅仅是一个 command 路径
2. **从源文件拉取上下文** — ROADMAP.md 获取 phases，PLAN.md `<objective>` 获取 plans
3. **command 用行内代码** — 反引号，易于复制粘贴，渲染为可点击链接
4. **`/clear` 说明** — 始终包含，保持简洁但解释原因
5. **用"也可选择"而非"其他选项"** — 更像应用风格
6. **视觉分隔符** — 上下用 `---` 使其突出

## 变体

### 执行下一个 Plan

```
---

## ▶ 下一步

**02-03: Refresh Token Rotation** — 添加 /api/auth/refresh 及滑动过期

`/gsd:execute-phase 2`

<sub>先 `/clear` → 清空上下文窗口</sub>

---

**也可选择：**
- 执行前审查 plan
- `/gsd:list-phase-assumptions 2` — 检查假设

---
```

### 执行 Phase 中最后一个 Plan

添加说明这是最后一个 plan 及后续内容：

```
---

## ▶ 下一步

**02-03: Refresh Token Rotation** — 添加 /api/auth/refresh 及滑动过期
<sub>Phase 2 的最后一个 plan</sub>

`/gsd:execute-phase 2`

<sub>先 `/clear` → 清空上下文窗口</sub>

---

**此步骤完成后：**
- Phase 2 → Phase 3 过渡
- 下一步：**Phase 3: Core Features** — 用户 dashboard 和设置

---
```

### Plan 一个 Phase

```
---

## ▶ 下一步

**Phase 2: Authentication** — 带 refresh token 的 JWT 登录流程

`/gsd:plan-phase 2`

<sub>先 `/clear` → 清空上下文窗口</sub>

---

**也可选择：**
- `/gsd:discuss-phase 2` — 先收集上下文
- `/gsd:research-phase 2` — 调研未知项
- 审查 roadmap

---
```

### Phase 完成，准备进入下一个

在下一步操作前展示完成状态：

```
---

## ✓ Phase 2 完成

3/3 个 plan 已执行

## ▶ 下一步

**Phase 3: Core Features** — 用户 dashboard、设置和数据导出

`/gsd:plan-phase 3`

<sub>先 `/clear` → 清空上下文窗口</sub>

---

**也可选择：**
- `/gsd:discuss-phase 3` — 先收集上下文
- `/gsd:research-phase 3` — 调研未知项
- 回顾 Phase 2 构建的内容

---
```

### 多个等权选项

当没有明确的主要操作时：

```
---

## ▶ 下一步

**Phase 3: Core Features** — 用户 dashboard、设置和数据导出

**直接 plan：** `/gsd:plan-phase 3`

**先讨论上下文：** `/gsd:discuss-phase 3`

**调研未知项：** `/gsd:research-phase 3`

<sub>先 `/clear` → 清空上下文窗口</sub>

---
```

### Milestone 完成

```
---

## Milestone v1.0 完成

全部 4 个 phase 已交付

## ▶ 下一步

**开始 v1.1** — questioning → research → requirements → roadmap

`/gsd:new-milestone`

<sub>先 `/clear` → 清空上下文窗口</sub>

---
```

## 拉取上下文

### 对于 phases（从 ROADMAP.md）：

```markdown
### Phase 2: Authentication
**目标**：带 refresh token 的 JWT 登录流程
```

提取：`**Phase 2: Authentication** — 带 refresh token 的 JWT 登录流程`

### 对于 plans（从 ROADMAP.md）：

```markdown
Plans:
- [ ] 02-03: 添加 refresh token rotation
```

或从 PLAN.md `<objective>`：

```xml
<objective>
添加带滑动过期窗口的 refresh token rotation。

目的：在不牺牲安全性的前提下延长会话生命周期。
</objective>
```

提取：`**02-03: Refresh Token Rotation** — 添加 /api/auth/refresh 及滑动过期`

## 反模式

### 不要：只有 command（无上下文）

```
## 继续

运行 `/clear`，然后粘贴：
/gsd:execute-phase 2
```

用户不知道 02-03 是关于什么的。

### 不要：缺少 /clear 说明

```
`/gsd:plan-phase 3`

先运行 /clear。
```

没有解释原因。用户可能跳过它。

### 不要：使用"其他选项"措辞

```
其他选项：
- 审查 roadmap
```

听起来像是附带的。改用"也可选择："。

### 不要：command 使用围栏代码块

```
```
/gsd:plan-phase 3
```
```

围栏块在模板中会产生嵌套歧义。改用行内反引号。
