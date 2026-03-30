# Discuss 模式：Assumptions vs Interview

GSD 的 discuss-phase 有两种在规划前收集实现上下文的模式。

## 模式

### `discuss`（默认）

原始的面试式流程。Claude 识别 phase 中的灰色地带，呈现它们供选择，然后对每个领域提问约 4 个问题。适用于：

- 代码库是新的早期 phase
- 用户有强烈意见想要主动表达的 phase
- 偏好引导式、对话式上下文收集的用户

### `assumptions`

代码库优先的流程。Claude 通过 subagent 深入分析代码库（读取 5-15 个相关文件），形成带证据的假设，并呈现给用户确认或纠正。适用于：

- 有清晰模式的成熟代码库
- 认为面试式问题很明显的用户
- 更快的上下文收集（约 2-4 次交互 vs 约 15-20 次）

## 配置

```bash
# 启用 assumptions 模式
gsd-tools config-set workflow.discuss_mode assumptions

# 切换回 interview 模式
gsd-tools config-set workflow.discuss_mode discuss
```

该设置是每个项目的（存储在 `.planning/config.json` 中）。

## Assumptions 模式工作原理

1. **Init** —— 与 discuss 模式相同（加载先前上下文、侦察代码库、检查 todos）
2. **深度分析** —— 探索 subagent 读取 5-15 个与 phase 相关的代码库文件
3. **呈现假设** —— 每个假设包含：
   - Claude 会怎么做及为什么（引用文件路径）
   - 如果假设不正确会出什么问题
   - 置信度（Confident / Likely / Unclear）
4. **确认或纠正** —— 用户审查假设，选择需要更改的
5. **写入 CONTEXT.md** —— 输出格式与 discuss 模式完全相同

## Flag 兼容性

| Flag | `discuss` 模式 | `assumptions` 模式 |
|------|---------------|-------------------|
| `--auto` | 自动选择推荐答案 | 跳过确认 gate，自动解决 Unclear 项 |
| `--batch` | 将问题分组批量处理 | N/A（纠正已批量处理） |
| `--text` | 纯文本问题（远程会话） | 纯文本问题（远程会话） |
| `--analyze` | 每个问题显示权衡表 | N/A（假设已包含证据） |

## 输出

两种模式产出完全相同的 CONTEXT.md，包含相同的 6 个部分：
- `<domain>` —— Phase 边界
- `<decisions>` —— 已锁定的实现决策
- `<canonical_refs>` —— 下游 agent 必须读取的 spec/文档
- `<code_context>` —— 可重用的资产、模式、集成点
- `<specifics>` —— 用户引用和偏好
- `<deferred>` —— 为未来 phase 记录的想法

下游 agent（researcher、planner、checker）以相同方式消费此文件，无论模式如何。
