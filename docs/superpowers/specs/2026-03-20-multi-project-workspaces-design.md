# 多项目工作区（`/gsd:new-workspace`）

**Issue：** #1241
**日期：** 2026-03-20
**状态：** 已批准

## 问题

GSD 绑定到每个工作目录下的一个 `.planning/` 目录。拥有多个独立项目（monorepo 风格的 20+ 子仓库）的用户，或在同一仓库中需要功能分支隔离的用户，无法在没有手动克隆和状态管理的情况下并行运行 GSD 会话。

## 解决方案

三个新命令，用于创建、列出和删除**物理工作区目录**——每个目录包含仓库副本（git worktree 或克隆）和独立的 `.planning/` 目录。

这覆盖两种用例：
- **多仓库编排（A）：** 工作区跨越父目录下的多个仓库
- **功能分支隔离（B）：** 工作区包含当前仓库的 worktree（A 的特殊情况，其中 `--repos .`）

## 命令

### `/gsd:new-workspace`

创建包含仓库副本和独立 `.planning/` 的工作区目录。

```
/gsd:new-workspace --name feature-b --repos hr-ui,ZeymoAPI --path ~/workspaces/feature-b
/gsd:new-workspace --name feature-b --repos . --strategy worktree   # 同仓库隔离
```

**参数：**

| 标志 | 必需 | 默认值 | 描述 |
|------|------|--------|------|
| `--name` | 是 | — | 工作区名称 |
| `--repos` | 否 | 交互选择 | 逗号分隔的仓库路径或名称 |
| `--path` | 否 | `~/gsd-workspaces/<name>` | 目标目录 |
| `--strategy` | 否 | `worktree` | `worktree`（轻量级，共享 .git）或 `clone`（完全独立） |
| `--branch` | 否 | `workspace/<name>` | 要检出的分支 |
| `--auto` | 否 | false | 跳过交互问题，使用默认值 |

### `/gsd:list-workspaces`

扫描 `~/gsd-workspaces/*/WORKSPACE.md` 以查找工作区清单。显示包含名称、路径、仓库数、GSD 状态（是否有 PROJECT.md、当前阶段）的表格。

### `/gsd:remove-workspace`

确认后删除工作区目录。对于 worktree 策略，首先为每个成员仓库运行 `git worktree remove`。如果任何仓库有未提交的更改则拒绝删除。

## 目录结构

```
~/gsd-workspaces/feature-b/          # 工作区根目录
├── WORKSPACE.md                      # 清单
├── .planning/                        # 独立的 GSD 规划目录
│   ├── PROJECT.md                    #（如果用户运行了 /gsd:new-project）
│   ├── STATE.md
│   └── config.json
├── hr-ui/                            # 源仓库的 git worktree
│   └──（workspace/feature-b 分支上的仓库内容）
└── ZeymoAPI/                         # 源仓库的 git worktree
    └──（workspace/feature-b 分支上的仓库内容）
```

关键属性：
- `.planning/` 位于工作区根目录，不在任何单个仓库内
- 每个仓库是工作区根目录下的同级目录
- `WORKSPACE.md` 是根目录下唯一的 GSD 特定文件（除了 `.planning/`）
- 对于 `--strategy clone`，结构相同，但仓库是完整克隆

## WORKSPACE.md 格式

```markdown
# 工作区：feature-b

创建时间：2026-03-20
策略：worktree

## 成员仓库

| 仓库 | 来源 | 分支 | 策略 |
|------|------|------|------|
| hr-ui | /root/source/repos/hr-ui | workspace/feature-b | worktree |
| ZeymoAPI | /root/source/repos/ZeymoAPI | workspace/feature-b | worktree |

## 备注

[用户可以添加关于此工作区用途的上下文]
```

## 工作流

### `/gsd:new-workspace` 工作流步骤

1. **设置** — 调用 `init new-workspace`，解析 JSON 上下文
2. **收集输入** — 如果未提供 `--name`/`--repos`/`--path`，交互式询问。对于仓库，显示 cwd 中的子 `.git` 目录作为选项
3. **验证** — 目标路径不存在（或为空）。源仓库存在且为 git 仓库
4. **创建工作区目录** — `mkdir -p <path>`
5. **复制仓库** — 对于每个仓库：
   - Worktree：`git worktree add <workspace>/<repo-name> -b workspace/<name>`
   - Clone：`git clone <source> <workspace>/<repo-name>`
6. **写入 WORKSPACE.md** — 包含源路径、策略、分支的清单
7. **初始化 .planning/** — `mkdir -p <workspace>/.planning`
8. **提供 /gsd:new-project** — 询问用户是否要在新工作区中运行项目初始化
9. **提交** — 如果启用了 commit_docs，原子提交 WORKSPACE.md
10. **完成** — 打印工作区路径和后续步骤

### 初始化函数（`cmdInitNewWorkspace`）

检测：
- cwd 中的子 git 仓库（用于交互式仓库选择）
- 目标路径是否已存在
- 源仓库是否有未提交的更改
- `git worktree` 是否可用
- 默认工作区基础目录（`~/gsd-workspaces/`）

返回包含工作流门控标志的 JSON。

## 错误处理

### 验证错误（阻止创建）

- **目标路径存在且非空** — 报错并建议选择不同的名称/路径
- **源仓库路径不存在或不是 git 仓库** — 列出失败仓库的错误
- **`git worktree add` 失败**（如分支已存在）— 回退到 `workspace/<name>-<timestamp>` 分支，或再次失败时报错

### 优雅处理

- **源仓库有未提交的更改** — 警告但允许（worktree 是全新检出分支，不复制工作目录状态）
- **多仓库工作区部分失败** — 用成功的仓库创建工作区，报告失败，写入部分 WORKSPACE.md
- **`--repos .`（当前仓库，情况 B）** — 从目录名或 git remote 检测仓库名称，用作子目录名

### 删除工作区安全

- **工作区仓库有未提交的更改** — 拒绝删除，打印哪些仓库有更改
- **worktree 删除失败**（如源仓库已删除）— 警告并继续目录清理
- **确认** — 需要显式输入工作区名称确认

### 列出工作区边界情况

- **`~/gsd-workspaces/` 不存在** — "未找到工作区"
- **WORKSPACE.md 存在但内部仓库已消失** — 显示工作区，将仓库标记为缺失

## 测试

### 单元测试（`tests/workspace.test.cjs`）

1. `cmdInitNewWorkspace` 返回正确的 JSON — 检测子 git 仓库、验证目标路径、检测 git worktree 可用性
2. WORKSPACE.md 生成 — 正确格式的仓库表格、策略、日期
3. 仓库发现 — 识别 cwd 子目录中的 `.git` 目录，跳过非 git 目录和文件
4. 验证 — 拒绝已存在的非空目标路径，拒绝非 git 源路径

### 集成测试（同一文件）

5. Worktree 创建 — 创建工作区，验证仓库目录是有效的 git worktree
6. Clone 创建 — 创建工作区，验证仓库是独立克隆
7. 列出工作区 — 创建两个工作区，验证列表输出包含两者
8. 删除工作区 — 创建带有 worktree 的工作区，删除它，验证清理完成
9. 部分失败 — 一个有效仓库 + 一个无效路径，仅用有效仓库创建工作区

所有测试使用临时目录并在完成后自行清理。遵循现有的 `node:test` + `node:assert` 模式。

## 实现文件

| 组件 | 路径 |
|------|------|
| 命令：new-workspace | `commands/gsd/new-workspace.md` |
| 命令：list-workspaces | `commands/gsd/list-workspaces.md` |
| 命令：remove-workspace | `commands/gsd/remove-workspace.md` |
| 工作流：new-workspace | `get-shit-done/workflows/new-workspace.md` |
| 工作流：list-workspaces | `get-shit-done/workflows/list-workspaces.md` |
| 工作流：remove-workspace | `get-shit-done/workflows/remove-workspace.md` |
| 初始化函数 | `get-shit-done/bin/lib/init.cjs`（添加 `cmdInitNewWorkspace`、`cmdInitListWorkspaces`、`cmdInitRemoveWorkspace`） |
| 路由 | `get-shit-done/bin/gsd-tools.cjs`（在 init switch 中添加 case） |
| 测试 | `tests/workspace.test.cjs` |

## 设计决策

| 决策 | 理由 |
|------|------|
| 物理目录而非逻辑注册表 | 文件系统是数据源——匹配 GSD 现有的基于 cwd 的检测模式 |
| Worktree 作为默认策略 | 轻量级（共享 .git 对象），快速创建，易于清理 |
| `.planning/` 位于工作区根目录 | 与单个仓库规划完全隔离。每个工作区是独立的 GSD 项目 |
| 无中央注册表 | 避免状态漂移。`list-workspaces` 直接扫描文件系统 |
| 情况 B 作为 A 的特殊情况 | `--repos .` 复用相同机制，无需特殊的功能分支代码 |
| 默认路径 `~/gsd-workspaces/<name>` | 为 `list-workspaces` 扫描提供可预测的位置，将工作区置于源仓库之外 |
