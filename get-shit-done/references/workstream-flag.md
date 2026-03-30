# Workstream 标志（`--ws`）

## 概述

`--ws <name>` 标志将 GSD 操作范围限定到特定 workstream，允许多个 Claude Code 实例在同一代码库上并行处理 milestone 工作。

## 解析优先级

1. `--ws <name>` 标志（显式，最高优先级）
2. `GSD_WORKSTREAM` 环境变量（per-instance）
3. `.planning/active-workstream` 文件（共享，最后写入者优先）
4. `null` — 扁平模式（无 workstreams）

## 路由传播

所有 workflow 路由 commands 包含 `${GSD_WS}`，它：
- 当 workstream 活跃时展开为 `--ws <name>`
- 在扁平模式下展开为空字符串（向后兼容）

这确保 workstream 范围自动贯穿 workflow：
`new-milestone → discuss-phase → plan-phase → execute-phase → transition`

## 目录结构

```
.planning/
├── PROJECT.md          # 共享
├── config.json         # 共享
├── milestones/         # 共享
├── codebase/           # 共享
├── active-workstream   # 指向当前 ws
└── workstreams/
    ├── feature-a/      # Workstream A
    │   ├── STATE.md
    │   ├── ROADMAP.md
    │   ├── REQUIREMENTS.md
    │   └── phases/
    └── feature-b/      # Workstream B
        ├── STATE.md
        ├── ROADMAP.md
        ├── REQUIREMENTS.md
        └── phases/
```

## CLI 使用

```bash
# 所有 gsd-tools commands 都接受 --ws
node gsd-tools.cjs state json --ws feature-a
node gsd-tools.cjs find-phase 3 --ws feature-b

# Workstream CRUD
node gsd-tools.cjs workstream create <name>
node gsd-tools.cjs workstream list
node gsd-tools.cjs workstream status <name>
node gsd-tools.cjs workstream complete <name>
```
