---
description: 管理并行 workstream——列出、创建、切换、状态、进度、完成和恢复
---

# /gsd:workstreams

管理并行 workstream 以进行并发 milestone 工作。

## 用法

`/gsd:workstreams [子命令] [参数]`

### 子命令

| 命令 | 描述 |
|------|------|
| `list` | 列出所有 workstream 及其状态 |
| `create <名称>` | 创建新 workstream |
| `status <名称>` | 单个 workstream 的详细状态 |
| `switch <名称>` | 设置活动 workstream |
| `progress` | 所有 workstream 的进度摘要 |
| `complete <名称>` | 归档已完成的 workstream |
| `resume <名称>` | 恢复 workstream 中的工作 |

## 步骤 1：解析子命令

解析用户输入以确定执行哪个 workstream 操作。
如果未提供子命令，默认为 `list`。

## 步骤 2：执行操作

### list
运行：`node "$GSD_TOOLS" workstream list --raw --cwd "$CWD"`
以表格形式展示 workstream，显示名称、状态、当前 phase 和进度。

### create
运行：`node "$GSD_TOOLS" workstream create <name> --raw --cwd "$CWD"`
创建后，展示新 workstream 路径并建议后续步骤：
- `/gsd:new-milestone --ws <name>` 来设置 milestone

### status
运行：`node "$GSD_TOOLS" workstream status <name> --raw --cwd "$CWD"`
展示详细的 phase 分解和状态信息。

### switch
运行：`node "$GSD_TOOLS" workstream set <name> --raw --cwd "$CWD"`
同时为当前会话设置 `GSD_WORKSTREAM` 环境变量。

### progress
运行：`node "$GSD_TOOLS" workstream progress --raw --cwd "$CWD"`
展示所有 workstream 的进度概览。

### complete
运行：`node "$GSD_TOOLS" workstream complete <name> --raw --cwd "$CWD"`
将 workstream 归档到 milestones/。

### resume
将 workstream 设置为活动状态并建议 `/gsd:resume-work --ws <name>`。

## 步骤 3：展示结果

将 gsd-tools 的 JSON 输出格式化为人类可读的展示。
在任何路由建议中包含 `${GSD_WS}` 标志。
