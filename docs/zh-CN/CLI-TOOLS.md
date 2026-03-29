# GSD CLI 工具参考

> `gsd-tools.cjs` 的编程 API 参考。由 workflow 和 agent 内部使用。面向用户的命令请参阅 [命令参考](COMMANDS.md)。

---

## 概述

`gsd-tools.cjs` 是一个 Node.js CLI 工具，替代了 GSD 约 50 个 command、workflow 和 agent 文件中重复的内联 bash 模式。它集中处理：配置解析、模型解析、phase 查找、git commit、摘要验证、状态管理和模板操作。

**位置：** `get-shit-done/bin/gsd-tools.cjs`
**模块：** `get-shit-done/bin/lib/` 中的 15 个领域模块

**用法：**
```bash
node gsd-tools.cjs <command> [args] [--raw] [--cwd <path>]
```

**全局 Flags：**
| Flag | 描述 |
|------|------|
| `--raw` | 机器可读输出（JSON 或纯文本，无格式化） |
| `--cwd <path>` | 覆盖工作目录（用于沙箱化 subagent） |

---

## 状态命令

管理 `.planning/STATE.md` —— 项目的活态记忆。

```bash
# 加载完整项目配置 + 状态为 JSON
node gsd-tools.cjs state load

# 输出 STATE.md frontmatter 为 JSON
node gsd-tools.cjs state json

# 更新单个字段
node gsd-tools.cjs state update <field> <value>

# 获取 STATE.md 内容或特定 section
node gsd-tools.cjs state get [section]

# 批量更新多个字段
node gsd-tools.cjs state patch --field1 val1 --field2 val2

# 递增计划计数器
node gsd-tools.cjs state advance-plan

# 记录执行指标
node gsd-tools.cjs state record-metric --phase N --plan M --duration Xmin [--tasks N] [--files N]

# 重新计算进度条
node gsd-tools.cjs state update-progress

# 添加决策
node gsd-tools.cjs state add-decision --summary "..." [--phase N] [--rationale "..."]
# 或从文件添加：
node gsd-tools.cjs state add-decision --summary-file path [--rationale-file path]

# 添加/解决阻塞项
node gsd-tools.cjs state add-blocker --text "..."
node gsd-tools.cjs state resolve-blocker --text "..."

# 记录会话连续性
node gsd-tools.cjs state record-session --stopped-at "..." [--resume-file path]
```

### 状态快照

完整 STATE.md 的结构化解析：

```bash
node gsd-tools.cjs state-snapshot
```

返回 JSON 含：当前位置、phase、plan、状态、决策、阻塞项、指标、最近活动。

---

## Phase 命令

管理 phase —— 目录、编号和 roadmap 同步。

```bash
# 按编号查找 phase 目录
node gsd-tools.cjs find-phase <phase>

# 计算下一个十进制 phase 编号用于插入
node gsd-tools.cjs phase next-decimal <phase>

# 追加新 phase 到 roadmap + 创建目录
node gsd-tools.cjs phase add <description>

# 在已有 phase 后插入十进制 phase
node gsd-tools.cjs phase insert <after> <description>

# 移除 phase，重新编号后续 phase
node gsd-tools.cjs phase remove <phase> [--force]

# 标记 phase 完成，更新状态 + roadmap
node gsd-tools.cjs phase complete <phase>

# 用 wave 和状态索引计划
node gsd-tools.cjs phase-plan-index <phase>

# 列出 phase 支持过滤
node gsd-tools.cjs phases list [--type planned|executed|all] [--phase N] [--include-archived]
```

---

## Roadmap 命令

解析和更新 `ROADMAP.md`。

```bash
# 从 ROADMAP.md 提取 phase section
node gsd-tools.cjs roadmap get-phase <phase>

# 完整 roadmap 解析含磁盘状态
node gsd-tools.cjs roadmap analyze

# 从磁盘更新进度表行
node gsd-tools.cjs roadmap update-plan-progress <N>
```

---

## 配置命令

读写 `.planning/config.json`。

```bash
# 用默认值初始化 config.json
node gsd-tools.cjs config-ensure-section

# 设置配置值（点号表示法）
node gsd-tools.cjs config-set <key> <value>

# 获取配置值
node gsd-tools.cjs config-get <key>

# 设置模型 profile
node gsd-tools.cjs config-set-model-profile <profile>
```

---

## 模型解析

```bash
# 根据当前 profile 获取 agent 的模型
node gsd-tools.cjs resolve-model <agent-name>
# 返回：opus | sonnet | haiku | inherit
```

Agent 名称：`gsd-planner`、`gsd-executor`、`gsd-phase-researcher`、`gsd-project-researcher`、`gsd-research-synthesizer`、`gsd-verifier`、`gsd-plan-checker`、`gsd-integration-checker`、`gsd-roadmapper`、`gsd-debugger`、`gsd-codebase-mapper`、`gsd-nyquist-auditor`

---

## 验证命令

验证计划、phase、引用和 commit。

```bash
# 验证 SUMMARY.md 文件
node gsd-tools.cjs verify-summary <path> [--check-count N]

# 检查 PLAN.md 结构 + 任务
node gsd-tools.cjs verify plan-structure <file>

# 检查所有计划都有摘要
node gsd-tools.cjs verify phase-completeness <phase>

# 检查 @-引用 + 路径是否可解析
node gsd-tools.cjs verify references <file>

# 批量验证 commit 哈希
node gsd-tools.cjs verify commits <hash1> [hash2] ...

# 检查 must_haves.artifacts
node gsd-tools.cjs verify artifacts <plan-file>

# 检查 must_haves.key_links
node gsd-tools.cjs verify key-links <plan-file>
```

---

## 验证命令

检查项目完整性。

```bash
# 检查 phase 编号、磁盘/roadmap 同步
node gsd-tools.cjs validate consistency

# 检查 .planning/ 完整性，可选修复
node gsd-tools.cjs validate health [--repair]
```

---

## 模板命令

模板选择和填充。

```bash
# 根据粒度选择摘要模板
node gsd-tools.cjs template select <type>

# 用变量填充模板
node gsd-tools.cjs template fill <type> --phase N [--plan M] [--name "..."] [--type execute|tdd] [--wave N] [--fields '{json}']
```

`fill` 的模板类型：`summary`、`plan`、`verification`

---

## Frontmatter 命令

对任意 Markdown 文件的 YAML frontmatter CRUD 操作。

```bash
# 提取 frontmatter 为 JSON
node gsd-tools.cjs frontmatter get <file> [--field key]

# 更新单个字段
node gsd-tools.cjs frontmatter set <file> --field key --value jsonVal

# 合并 JSON 到 frontmatter
node gsd-tools.cjs frontmatter merge <file> --data '{json}'

# 验证必填字段
node gsd-tools.cjs frontmatter validate <file> --schema plan|summary|verification
```

---

## 脚手架命令

创建预结构化文件和目录。

```bash
# 创建 CONTEXT.md 模板
node gsd-tools.cjs scaffold context --phase N

# 创建 UAT.md 模板
node gsd-tools.cjs scaffold uat --phase N

# 创建 VERIFICATION.md 模板
node gsd-tools.cjs scaffold verification --phase N

# 创建 phase 目录
node gsd-tools.cjs scaffold phase-dir --phase N --name "phase name"
```

---

## Init 命令（复合上下文加载）

一次调用加载特定 workflow 所需的全部上下文。返回含项目信息、配置、状态和 workflow 特定数据的 JSON。

```bash
node gsd-tools.cjs init execute-phase <phase>
node gsd-tools.cjs init plan-phase <phase>
node gsd-tools.cjs init new-project
node gsd-tools.cjs init new-milestone
node gsd-tools.cjs init quick <description>
node gsd-tools.cjs init resume
node gsd-tools.cjs init verify-work <phase>
node gsd-tools.cjs init phase-op <phase>
node gsd-tools.cjs init todos [area]
node gsd-tools.cjs init milestone-op
node gsd-tools.cjs init map-codebase
node gsd-tools.cjs init progress
```

**大负载处理：** 当输出超过约 50KB 时，CLI 将其写入临时文件并返回 `@file:/tmp/gsd-init-XXXXX.json`。Workflow 检查 `@file:` 前缀并从磁盘读取：

```bash
INIT=$(node gsd-tools.cjs init execute-phase "1")
if [[ "$INIT" == @file:* ]]; then INIT=$(cat "${INIT#@file:}"); fi
```

---

## Milestone 命令

```bash
# 归档 milestone
node gsd-tools.cjs milestone complete <version> [--name <name>] [--archive-phases]

# 标记需求为完成
node gsd-tools.cjs requirements mark-complete <ids>
# 接受格式：REQ-01,REQ-02 或 REQ-01 REQ-02 或 [REQ-01, REQ-02]
```

---

## 实用命令

```bash
# 将文本转换为 URL 安全的 slug
node gsd-tools.cjs generate-slug "Some Text Here"
# → some-text-here

# 获取时间戳
node gsd-tools.cjs current-timestamp [full|date|filename]

# 计数和列出待处理的 todos
node gsd-tools.cjs list-todos [area]

# 检查文件/目录是否存在
node gsd-tools.cjs verify-path-exists <path>

# 聚合所有 SUMMARY.md 数据
node gsd-tools.cjs history-digest

# 从 SUMMARY.md 提取结构化数据
node gsd-tools.cjs summary-extract <path> [--fields field1,field2]

# 项目统计
node gsd-tools.cjs stats [json|table]

# 进度渲染
node gsd-tools.cjs progress [json|table|bar]

# 完成一个 todo
node gsd-tools.cjs todo complete <filename>

# UAT 审计 —— 扫描所有 phase 中未解决的项目
node gsd-tools.cjs audit-uat

# 带配置检查的 Git commit
node gsd-tools.cjs commit <message> [--files f1 f2] [--amend] [--no-verify]
```

> **`--no-verify`**：跳过 pre-commit hooks。由并行 executor agent 在基于 wave 的执行期间使用，以避免构建锁竞争（例如 Rust 项目中的 cargo lock 冲突）。Orchestrator 在每个 wave 完成后运行一次 hooks。在顺序执行期间不要使用 `--no-verify` —— 让 hooks 正常运行。

# Web 搜索（需要 Brave API key）
node gsd-tools.cjs websearch <query> [--limit N] [--freshness day|week|month]
```

---

## 模块架构

| 模块 | 文件 | 导出 |
|------|------|------|
| Core | `lib/core.cjs` | `error()`、`output()`、`parseArgs()`、共享工具 |
| State | `lib/state.cjs` | 所有 `state` 子命令、`state-snapshot` |
| Phase | `lib/phase.cjs` | Phase CRUD、`find-phase`、`phase-plan-index`、`phases list` |
| Roadmap | `lib/roadmap.cjs` | Roadmap 解析、phase 提取、进度更新 |
| Config | `lib/config.cjs` | 配置读写、section 初始化 |
| Verify | `lib/verify.cjs` | 所有验证和校验命令 |
| Template | `lib/template.cjs` | 模板选择和变量填充 |
| Frontmatter | `lib/frontmatter.cjs` | YAML frontmatter CRUD |
| Init | `lib/init.cjs` | 所有 workflow 的复合上下文加载 |
| Milestone | `lib/milestone.cjs` | Milestone 归档、需求标记 |
| Commands | `lib/commands.cjs` | 杂项：slug、timestamp、todos、scaffold、stats、websearch |
| Model Profiles | `lib/model-profiles.cjs` | Profile 解析表 |
| UAT | `lib/uat.cjs` | 跨 phase UAT/验证审计 |
| Profile Output | `lib/profile-output.cjs` | 开发者画像格式化 |
| Profile Pipeline | `lib/profile-pipeline.cjs` | 会话分析流水线 |
