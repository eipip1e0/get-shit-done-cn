# Research 模板

用于 `.planning/phases/XX-name/{phase_num}-RESEARCH.md` 的模板 — planning 前的全面生态系统调查。

**目的：** 记录 Claude 要良好实现一个 phase 需要知道什么 — 不仅是 "哪个库"，还有 "专家如何构建这个"。

---

## 文件模板

```markdown
# Phase [X]: [名称] - Research

**调查日期：** [date]
**领域：** [主要技术/问题领域]
**置信度：** [HIGH/MEDIUM/LOW]

<user_constraints>
## 用户约束（来自 CONTEXT.md）

**关键：** 如果存在来自 /gsd:discuss-phase 的 CONTEXT.md，在此逐字复制锁定的决策。Planner 必须遵守这些。

### 锁定的决策
[从 CONTEXT.md 的 `## Decisions` 部分复制 — 这些不可协商]
- [决策 1]
- [决策 2]

### Claude 自行决定
[从 CONTEXT.md 复制 — researcher/planner 可以选择的领域]
- [领域 1]
- [领域 2]

### 延迟的想法（超出范围）
[从 CONTEXT.md 复制 — 不要调查或规划这些]
- [延迟 1]
- [延迟 2]

**如果不存在 CONTEXT.md：** 写 "没有用户约束 — 所有决策由 Claude 自行决定"
</user_constraints>

<research_summary>
## 摘要

[2-3 段执行摘要]
- 调查了什么
- 标准方法是什么
- 关键推荐

**主要推荐：** [一句话可操作指导]
</research_summary>

<standard_stack>
## 标准技术栈

此领域成熟的库/工具：

### 核心
| 库 | 版本 | 目的 | 为何是标准 |
|----|------|------|-----------|
| [name] | [ver] | [它做什么] | [专家为何使用它] |
| [name] | [ver] | [它做什么] | [专家为何使用它] |

### 辅助
| 库 | 版本 | 目的 | 何时使用 |
|----|------|------|---------|
| [name] | [ver] | [它做什么] | [用例] |
| [name] | [ver] | [它做什么] | [用例] |

### 考虑的替代方案
| 替代 | 可以使用 | 权衡 |
|------|---------|------|
| [标准] | [替代方案] | [替代方案何时有意义] |

**安装：**
```bash
npm install [packages]
# 或
yarn add [packages]
```
</standard_stack>

<architecture_patterns>
## 架构模式

### 推荐的项目结构
```
src/
├── [folder]/        # [目的]
├── [folder]/        # [目的]
└── [folder]/        # [目的]
```

### 模式 1：[模式名称]
**内容：** [描述]
**何时使用：** [条件]
**示例：**
```typescript
// [来自 Context7/官方文档的代码示例]
```

### 模式 2：[模式名称]
**内容：** [描述]
**何时使用：** [条件]
**示例：**
```typescript
// [代码示例]
```

### 要避免的反模式
- **[反模式]：** [为何不好，应该怎么做]
- **[反模式]：** [为何不好，应该怎么做]
</architecture_patterns>

<dont_hand_roll>
## 不要手写

看起来简单但已有现成解决方案的问题：

| 问题 | 不要构建 | 改用 | 为什么 |
|------|---------|------|--------|
| [问题] | [你会构建什么] | [库] | [边界情况、复杂度] |
| [问题] | [你会构建什么] | [库] | [边界情况、复杂度] |
| [问题] | [你会构建什么] | [库] | [边界情况、复杂度] |

**关键洞察：** [为何自定义解决方案在此领域更差]
</dont_hand_roll>

<common_pitfalls>
## 常见陷阱

### 陷阱 1：[名称]
**出错情况：** [描述]
**发生原因：** [根本原因]
**如何避免：** [预防策略]
**警告信号：** [如何早期检测]

### 陷阱 2：[名称]
**出错情况：** [描述]
**发生原因：** [根本原因]
**如何避免：** [预防策略]
**警告信号：** [如何早期检测]

### 陷阱 3：[名称]
**出错情况：** [描述]
**发生原因：** [根本原因]
**如何避免：** [预防策略]
**警告信号：** [如何早期检测]
</common_pitfalls>

<code_examples>
## 代码示例

来自官方来源的已验证模式：

### [常见操作 1]
```typescript
// 来源：[Context7/官方文档 URL]
[code]
```

### [常见操作 2]
```typescript
// 来源：[Context7/官方文档 URL]
[code]
```

### [常见操作 3]
```typescript
// 来源：[Context7/官方文档 URL]
[code]
```
</code_examples>

<sota_updates>
## 最新技术水平（2024-2025）

最近的变化：

| 旧方法 | 当前方法 | 何时改变 | 影响 |
|--------|---------|---------|------|
| [old] | [new] | [date/version] | [对实现意味着什么] |

**要考虑的新工具/模式：**
- [工具/模式]：[它启用什么，何时使用]
- [工具/模式]：[它启用什么，何时使用]

**已弃用/过时：**
- [内容]：[为何过时，什么替代了它]
</sota_updates>

<open_questions>
## 未决问题

无法完全解决的事情：

1. **[问题]**
   - 我们知道的：[部分信息]
   - 不清楚的：[差距]
   - 推荐：[如何在 planning/execution 期间处理]

2. **[问题]**
   - 我们知道的：[部分信息]
   - 不清楚的：[差距]
   - 推荐：[如何处理]
</open_questions>

<sources>
## 来源

### 主要（高置信度）
- [Context7 library ID] - [获取的主题]
- [官方文档 URL] - [检查了什么]

### 次要（中置信度）
- [用官方来源验证的 WebSearch] - [发现 + 验证]

### 第三（低置信度 - 需要验证）
- [仅 WebSearch] - [发现，标记待实现期间验证]
</sources>

<metadata>
## 元数据

**调查范围：**
- 核心技术：[什么]
- 生态系统：[探索的库]
- 模式：[调查的模式]
- 陷阱：[检查的领域]

**置信度分解：**
- 标准技术栈：[HIGH/MEDIUM/LOW] - [原因]
- 架构：[HIGH/MEDIUM/LOW] - [原因]
- 陷阱：[HIGH/MEDIUM/LOW] - [原因]
- 代码示例：[HIGH/MEDIUM/LOW] - [原因]

**调查日期：** [date]
**有效期至：** [估计 - 稳定技术 30 天，快速变化的 7 天]
</metadata>

---
*Phase: XX-name*
*调查完成: [date]*
*准备就绪可供规划: [yes/no]*
```

---

## 指南

**何时创建：**
- 在小众/复杂领域 planning phases 之前
- 当 Claude 的训练数据可能过时或稀疏时
- 当 "专家如何做" 比 "哪个库" 更重要时

**结构：**
- 使用 XML 标签作为 section markers（匹配 GSD 模板）
- 七个核心部分：summary、standard_stack、architecture_patterns、dont_hand_roll、common_pitfalls、code_examples、sources
- 所有部分必需（驱动全面调查）

**内容质量：**
- 标准技术栈：具体版本，不仅仅是名称
- 架构：包含来自权威来源的实际代码示例
- 不要手写：明确说明不要自己解决什么问题
- 陷阱：包含警告信号，而不仅仅是 "不要这样做"
- 来源：诚实标记置信度级别

**与 planning 的集成：**
- RESEARCH.md 作为 @context 引用加载到 PLAN.md 中
- 标准技术栈指导库选择
- 不要手写防止自定义解决方案
- 陷阱指导验证标准
- 代码示例可以在 task actions 中引用

**创建后：**
- 文件位于 phase 目录：`.planning/phases/XX-name/{phase_num}-RESEARCH.md`
- 在 planning workflow 期间引用
- plan-phase 在存在时自动加载它
