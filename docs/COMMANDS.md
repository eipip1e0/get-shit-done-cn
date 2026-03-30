# GSD 命令参考

> 完整的命令语法、flags、选项和示例。功能详情请参阅 [功能参考](FEATURES.md)。Workflow 流程请参阅 [用户指南](USER-GUIDE.md)。

---

## 命令语法

- **Claude Code / Gemini / Copilot：** `/gsd:command-name [args]`
- **OpenCode：** `/gsd-command-name [args]`
- **Codex：** `$gsd-command-name [args]`

---

## 核心 Workflow 命令

### `/gsd:new-project`

通过深度上下文收集初始化新项目。

| Flag | 描述 |
|------|------|
| `--auto @file.md` | 从文档自动提取，跳过交互式提问 |

**前置条件：** 不存在 `.planning/PROJECT.md`
**产出：** `PROJECT.md`、`REQUIREMENTS.md`、`ROADMAP.md`、`STATE.md`、`config.json`、`research/`、`CLAUDE.md`

```bash
/gsd:new-project                    # 交互模式
/gsd:new-project --auto @prd.md     # 从 PRD 自动提取
```

---

### `/gsd:new-workspace`

创建带有仓库副本和独立 `.planning/` 目录的隔离 workspace。

| Flag | 描述 |
|------|------|
| `--name <name>` | Workspace 名称（必填） |
| `--repos repo1,repo2` | 逗号分隔的仓库路径或名称 |
| `--path /target` | 目标目录（默认：`~/gsd-workspaces/<name>`） |
| `--strategy worktree\|clone` | 复制策略（默认：`worktree`） |
| `--branch <name>` | 要 checkout 的分支（默认：`workspace/<name>`） |
| `--auto` | 跳过交互式提问 |

**使用场景：**
- 多仓库：在仓库子集上工作，使用隔离的 GSD 状态
- 功能隔离：`--repos .` 创建当前仓库的 worktree

**产出：** `WORKSPACE.md`、`.planning/`、仓库副本（worktree 或 clone）

```bash
/gsd:new-workspace --name feature-b --repos hr-ui,ZeymoAPI
/gsd:new-workspace --name feature-b --repos . --strategy worktree  # 同仓库隔离
/gsd:new-workspace --name spike --repos api,web --strategy clone   # 完整克隆
```

---

### `/gsd:list-workspaces`

列出活跃的 GSD workspace 及其状态。

**扫描：** `~/gsd-workspaces/` 中的 `WORKSPACE.md` 清单
**显示：** 名称、仓库数、策略、GSD 项目状态

```bash
/gsd:list-workspaces
```

---

### `/gsd:remove-workspace`

移除 workspace 并清理 git worktree。

| 参数 | 必填 | 描述 |
|------|------|------|
| `<name>` | 是 | 要移除的 workspace 名称 |

**安全：** 如果任何仓库有未提交的更改，拒绝移除。需要名称确认。

```bash
/gsd:remove-workspace feature-b
```

---

### `/gsd:discuss-phase`

在规划之前捕获实现决策。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号（默认为当前 phase） |

| Flag | 描述 |
|------|------|
| `--auto` | 为所有问题自动选择推荐默认值 |
| `--batch` | 将问题分组批量采集，而非逐个询问 |
| `--analyze` | 在讨论中添加权衡分析 |

**前置条件：** `.planning/ROADMAP.md` 存在
**产出：** `{phase}-CONTEXT.md`、`{phase}-DISCUSSION-LOG.md`（审计线索）

```bash
/gsd:discuss-phase 1                # Phase 1 的交互式讨论
/gsd:discuss-phase 3 --auto         # 为 Phase 3 自动选择默认值
/gsd:discuss-phase --batch          # 当前 phase 的批量模式
/gsd:discuss-phase 2 --analyze      # 带权衡分析的讨论
```

---

### `/gsd:ui-phase`

为前端 phase 生成 UI 设计合约。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号（默认为当前 phase） |

**前置条件：** `.planning/ROADMAP.md` 存在，phase 有前端/UI 工作
**产出：** `{phase}-UI-SPEC.md`

```bash
/gsd:ui-phase 2                     # Phase 2 的设计合约
```

---

### `/gsd:plan-phase`

研究、规划和验证一个 phase。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号（默认为下一个未规划的 phase） |

| Flag | 描述 |
|------|------|
| `--auto` | 跳过交互式确认 |
| `--research` | 即使 RESEARCH.md 存在也强制重新研究 |
| `--skip-research` | 跳过领域研究步骤 |
| `--gaps` | 缺口关闭模式（读取 VERIFICATION.md，跳过研究） |
| `--skip-verify` | 跳过 plan checker 验证循环 |
| `--prd <file>` | 使用 PRD 文件替代 discuss-phase 获取上下文 |
| `--reviews` | 使用 REVIEWS.md 中的跨 AI 审查反馈重新规划 |

**前置条件：** `.planning/ROADMAP.md` 存在
**产出：** `{phase}-RESEARCH.md`、`{phase}-{N}-PLAN.md`、`{phase}-VALIDATION.md`

```bash
/gsd:plan-phase 1                   # 研究 + 规划 + 验证 phase 1
/gsd:plan-phase 3 --skip-research   # 跳过研究规划（熟悉领域）
/gsd:plan-phase --auto              # 非交互式规划
```

---

### `/gsd:execute-phase`

使用基于 wave 的并行化执行 phase 中的所有计划，或运行特定 wave。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | **是** | 要执行的 phase 编号 |
| `--wave N` | 否 | 仅执行 phase 中的 Wave `N` |

**前置条件：** Phase 有 PLAN.md 文件
**产出：** 每个计划的 `{phase}-{N}-SUMMARY.md`、git commit，以及 phase 完全完成时的 `{phase}-VERIFICATION.md`

```bash
/gsd:execute-phase 1                # 执行 phase 1
/gsd:execute-phase 1 --wave 2       # 仅执行 Wave 2
```

---

### `/gsd:verify-work`

带自动诊断的用户验收测试。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号（默认为最后执行的 phase） |

**前置条件：** Phase 已被执行
**产出：** `{phase}-UAT.md`，发现问题时生成修复计划

```bash
/gsd:verify-work 1                  # Phase 1 的 UAT
```

---

### `/gsd:next`

自动推进到下一个逻辑 workflow 步骤。读取项目状态并运行适当的命令。

**前置条件：** `.planning/` 目录存在
**行为：**
- 无项目 → 建议 `/gsd:new-project`
- Phase 需要讨论 → 运行 `/gsd:discuss-phase`
- Phase 需要规划 → 运行 `/gsd:plan-phase`
- Phase 需要执行 → 运行 `/gsd:execute-phase`
- Phase 需要验证 → 运行 `/gsd:verify-work`
- 所有 phase 完成 → 建议 `/gsd:complete-milestone`

```bash
/gsd:next                           # 自动检测并运行下一步
```

---

### `/gsd:session-report`

生成会话报告，包含工作摘要、成果和预估资源使用。

**前置条件：** 有近期工作的活跃项目
**产出：** `.planning/reports/SESSION_REPORT.md`

```bash
/gsd:session-report                 # 生成会话后摘要
```

**报告包含：**
- 执行的工作（commits、执行的计划、推进的 phase）
- 成果和交付物
- 阻塞项和已做的决策
- 预估的 token/成本使用
- 后续步骤建议

---

### `/gsd:ship`

从完成的 phase 工作创建 PR，自动生成 body。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号或 milestone 版本（如 `4` 或 `v1.0`） |
| `--draft` | 否 | 以草稿 PR 创建 |

**前置条件：** Phase 已验证（`/gsd:verify-work` 通过），`gh` CLI 已安装并认证
**产出：** 带有从规划工件生成的丰富 body 的 GitHub PR，STATE.md 已更新

```bash
/gsd:ship 4                         # 发布 phase 4
/gsd:ship 4 --draft                 # 以草稿 PR 发布
```

**PR body 包含：**
- 来自 ROADMAP.md 的 phase 目标
- 来自 SUMMARY.md 文件的变更摘要
- 已处理的需求（REQ-ID）
- 验证状态
- 关键决策

---

### `/gsd:ui-review`

对已实现的前端进行回顾性 6 柱视觉审计。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号（默认为最后执行的 phase） |

**前置条件：** 项目有前端代码（可独立使用，无需 GSD 项目）
**产出：** `{phase}-UI-REVIEW.md`、`.planning/ui-reviews/` 中的截图

```bash
/gsd:ui-review                      # 审计当前 phase
/gsd:ui-review 3                    # 审计 phase 3
```

---

### `/gsd:audit-uat`

跨 phase 审计所有未完成的 UAT 和验证项目。

**前置条件：** 至少有一个 phase 已执行并有 UAT 或验证
**产出：** 分类审计报告含人工测试计划

```bash
/gsd:audit-uat
```

---

### `/gsd:audit-milestone`

验证 milestone 是否达到其完成定义。

**前置条件：** 所有 phase 已执行
**产出：** 含差距分析的审计报告

```bash
/gsd:audit-milestone
```

---

### `/gsd:complete-milestone`

归档 milestone，打 tag 发布。

**前置条件：** Milestone 审计完成（推荐）
**产出：** `MILESTONES.md` 条目、git tag

```bash
/gsd:complete-milestone
```

---

### `/gsd:milestone-summary`

从 milestone 工件生成综合项目摘要，用于团队入职和审查。

| 参数 | 必填 | 描述 |
|------|------|------|
| `version` | 否 | Milestone 版本（默认为当前/最新 milestone） |

**前置条件：** 至少有一个进行中或已完成的 milestone
**产出：** `.planning/reports/MILESTONE_SUMMARY-v{version}.md`

**摘要包含：**
- 概述、架构决策、逐 phase 分解
- 关键决策和权衡
- 需求覆盖
- 技术债务和延期项目
- 新团队成员入门指南
- 生成后提供交互式 Q&A

```bash
/gsd:milestone-summary                # 摘要当前 milestone
/gsd:milestone-summary v1.0           # 摘要特定 milestone
```

---

### `/gsd:new-milestone`

开始下一个版本周期。

| 参数 | 必填 | 描述 |
|------|------|------|
| `name` | 否 | Milestone 名称 |
| `--reset-phase-numbers` | 否 | 在新 milestone 中从 Phase 1 重新开始，并在 roadmapping 前归档旧 phase 目录 |

**前置条件：** 前一个 milestone 已完成
**产出：** 更新的 `PROJECT.md`、新的 `REQUIREMENTS.md`、新的 `ROADMAP.md`

```bash
/gsd:new-milestone                  # 交互式
/gsd:new-milestone "v2.0 Mobile"    # 命名 milestone
/gsd:new-milestone --reset-phase-numbers "v2.0 Mobile"  # 从 1 重新编号
```

---

## Phase 管理命令

### `/gsd:add-phase`

追加新 phase 到 roadmap。

```bash
/gsd:add-phase                      # 交互式 —— 描述 phase
```

### `/gsd:insert-phase`

使用十进制编号在 phase 之间插入紧急工作。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | 在此 phase 编号后插入 |

```bash
/gsd:insert-phase 3                 # 在 phase 3 和 4 之间插入 → 创建 3.1
```

### `/gsd:remove-phase`

移除未来 phase 并重新编号后续 phase。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | 要移除的 phase 编号 |

```bash
/gsd:remove-phase 7                 # 移除 phase 7，重新编号 8→7、9→8 等。
```

### `/gsd:list-phase-assumptions`

在规划前预览 Claude 的预期方案。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号 |

```bash
/gsd:list-phase-assumptions 2       # 查看 phase 2 的假设
```

### `/gsd:plan-milestone-gaps`

创建 phase 以关闭 milestone 审计发现的缺口。

```bash
/gsd:plan-milestone-gaps             # 为每个审计缺口创建 phase
```

### `/gsd:research-phase`

仅深度生态研究（独立 —— 通常改用 `/gsd:plan-phase`）。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号 |

```bash
/gsd:research-phase 4               # 研究 phase 4 领域
```

### `/gsd:validate-phase`

回顾性审计并填补 Nyquist 验证缺口。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号 |

```bash
/gsd:validate-phase 2               # 审计 phase 2 的测试覆盖
```

---

## 导航命令

### `/gsd:progress`

显示状态和下一步。

```bash
/gsd:progress                       # "我在哪？下一步是什么？"
```

### `/gsd:resume-work`

从上次会话恢复完整上下文。

```bash
/gsd:resume-work                    # 在 context 重置或新会话后
```

### `/gsd:pause-work`

在 phase 中途停止时保存上下文交接。

```bash
/gsd:pause-work                     # 创建 continue-here.md
```

### `/gsd:manager`

交互式命令中心，从一个终端管理多个 phase。

**前置条件：** `.planning/ROADMAP.md` 存在
**行为：**
- 所有 phase 的仪表板，含视觉状态指示器
- 根据依赖和进度推荐最优下一步
- 派发工作：discuss 内联运行，plan/execute 作为后台 agent 运行
- 专为高级用户从一个终端并行化跨 phase 工作而设计

```bash
/gsd:manager                        # 打开命令中心仪表板
```

---

### `/gsd:help`

显示所有命令和用法指南。

```bash
/gsd:help                           # 快速参考
```

---

## 实用命令

### `/gsd:quick`

执行临时任务并享有 GSD 保证。

| Flag | 描述 |
|------|------|
| `--full` | 启用计划检查（2 次迭代）+ 执行后验证 |
| `--discuss` | 轻量级规划前讨论 |
| `--research` | 在规划前生成聚焦的 researcher |

Flags 可组合使用。

```bash
/gsd:quick                          # 基本快速任务
/gsd:quick --discuss --research     # 讨论 + 研究 + 规划
/gsd:quick --full                   # 含计划检查和验证
/gsd:quick --discuss --research --full  # 所有可选阶段
```

### `/gsd:autonomous`

自主运行所有剩余 phase。

| Flag | 描述 |
|------|------|
| `--from N` | 从特定 phase 编号开始 |

```bash
/gsd:autonomous                     # 运行所有剩余 phase
/gsd:autonomous --from 3            # 从 phase 3 开始
```

### `/gsd:do`

将自由格式文本路由到正确的 GSD 命令。

```bash
/gsd:do                             # 然后描述你想要什么
```

### `/gsd:note`

零摩擦想法捕获 —— 追加、列出或将 note 提升为 todo。

| 参数 | 必填 | 描述 |
|------|------|------|
| `text` | 否 | 要捕获的 note 文本（默认：追加模式） |
| `list` | 否 | 列出项目和全局范围的所有 notes |
| `promote N` | 否 | 将 note N 转换为结构化 todo |

| Flag | 描述 |
|------|------|
| `--global` | 对 note 操作使用全局范围 |

```bash
/gsd:note "Consider caching strategy for API responses"
/gsd:note list
/gsd:note promote 3
```

### `/gsd:debug`

带持久化状态的系统化调试。

| 参数 | 必填 | 描述 |
|------|------|------|
| `description` | 否 | Bug 描述 |

```bash
/gsd:debug "Login button not responding on mobile Safari"
```

### `/gsd:add-todo`

捕获想法或任务以备后用。

| 参数 | 必填 | 描述 |
|------|------|------|
| `description` | 否 | Todo 描述 |

```bash
/gsd:add-todo "Consider adding dark mode support"
```

### `/gsd:check-todos`

列出待处理的 todos 并选择一个进行处理。

```bash
/gsd:check-todos
```

### `/gsd:add-tests`

为已完成的 phase 生成测试。

| 参数 | 必填 | 描述 |
|------|------|------|
| `N` | 否 | Phase 编号 |

```bash
/gsd:add-tests 2                    # 为 phase 2 生成测试
```

### `/gsd:stats`

显示项目统计。

```bash
/gsd:stats                          # 项目指标仪表板
```

### `/gsd:profile-user`

从 Claude Code 会话分析跨 8 个维度生成开发者行为画像（沟通风格、决策模式、调试方法、UX 偏好、技术选型、挫折触发点、学习风格、解释深度）。生成个性化 Claude 响应的工件。

| Flag | 描述 |
|------|------|
| `--questionnaire` | 使用交互式问卷而非会话分析 |
| `--refresh` | 重新分析会话并重新生成画像 |

**生成的工件：**
- `USER-PROFILE.md` —— 完整行为画像
- `/gsd:dev-preferences` 命令 —— 在任何会话中加载偏好
- `CLAUDE.md` 画像部分 —— 由 Claude Code 自动发现

```bash
/gsd:profile-user                   # 分析会话并构建画像
/gsd:profile-user --questionnaire   # 交互式问卷回退
/gsd:profile-user --refresh         # 从新分析重新生成
```

### `/gsd:health`

验证 `.planning/` 目录完整性。

| Flag | 描述 |
|------|------|
| `--repair` | 自动修复可恢复的问题 |

```bash
/gsd:health                         # 检查完整性
/gsd:health --repair                # 检查并修复
```

### `/gsd:cleanup`

归档已完成 milestone 积累的 phase 目录。

```bash
/gsd:cleanup
```

---

## 诊断命令

### `/gsd:forensics`

对失败或卡住的 GSD workflow 进行事后调查。

| 参数 | 必填 | 描述 |
|------|------|------|
| `description` | 否 | 问题描述（省略时提示输入） |

**前置条件：** `.planning/` 目录存在
**产出：** `.planning/forensics/report-{timestamp}.md`

**调查覆盖：**
- Git 历史分析（近期 commit、卡住模式、时间间隔）
- 工件完整性（已完成 phase 的预期文件）
- STATE.md 异常和会话历史
- 未提交的工作、冲突、放弃的更改
- 至少检查 4 种异常类型（卡住循环、缺少工件、放弃的工作、崩溃/中断）
- 如果存在可操作的发现，提供创建 GitHub issue

```bash
/gsd:forensics                              # 交互式 —— 提示输入问题
/gsd:forensics "Phase 3 execution stalled"  # 带问题描述
```

---

## Workstream 管理

### `/gsd:workstreams`

管理并行 workstream，用于在不同 milestone 领域并发工作。

**子命令：**

| 子命令 | 描述 |
|--------|------|
| `list` | 列出所有 workstream 及状态（无子命令时的默认行为） |
| `create <name>` | 创建新 workstream |
| `status <name>` | 单个 workstream 的详细状态 |
| `switch <name>` | 设置活跃 workstream |
| `progress` | 所有 workstream 的进度摘要 |
| `complete <name>` | 归档已完成的 workstream |
| `resume <name>` | 恢复 workstream 中的工作 |

**前置条件：** 活跃的 GSD 项目
**产出：** `.planning/` 下的 workstream 目录，每个 workstream 的状态跟踪

```bash
/gsd:workstreams                    # 列出所有 workstreams
/gsd:workstreams create backend-api # 创建新 workstream
/gsd:workstreams switch backend-api # 设置活跃 workstream
/gsd:workstreams status backend-api # 详细状态
/gsd:workstreams progress           # 跨 workstream 进度概览
/gsd:workstreams complete backend-api  # 归档已完成的 workstream
/gsd:workstreams resume backend-api    # 恢复 workstream 中的工作
```

---

## 配置命令

### `/gsd:settings`

交互式配置 workflow 开关和 model profile。

```bash
/gsd:settings                       # 交互式配置
```

### `/gsd:set-profile`

快速 profile 切换。

| 参数 | 必填 | 描述 |
|------|------|------|
| `profile` | **是** | `quality`、`balanced`、`budget` 或 `inherit` |

```bash
/gsd:set-profile budget             # 切换到 budget profile
/gsd:set-profile quality            # 切换到 quality profile
```

---

## Brownfield 命令

### `/gsd:map-codebase`

使用并行 mapper agent 分析现有代码库。

| 参数 | 必填 | 描述 |
|------|------|------|
| `area` | 否 | 将映射范围限定到特定区域 |

```bash
/gsd:map-codebase                   # 完整代码库分析
/gsd:map-codebase auth              # 专注 auth 区域
```

---

## 更新命令

### `/gsd:update`

带 changelog 预览的 GSD 更新。

```bash
/gsd:update                         # 检查更新并安装
```

### `/gsd:reapply-patches`

在 GSD 更新后恢复本地修改。

```bash
/gsd:reapply-patches                # 合并回本地更改
```

---

## 快速和内联命令

### `/gsd:fast`

内联执行琐碎任务 —— 无 subagent、无规划开销。适用于拼写修复、配置更改、小重构、遗忘的 commit。

| 参数 | 必填 | 描述 |
|------|------|------|
| `task description` | 否 | 要做什么（省略时提示输入） |

**不是 `/gsd:quick` 的替代品** —— 对于需要研究、多步规划或验证的任务请使用 `/gsd:quick`。

```bash
/gsd:fast "fix typo in README"
/gsd:fast "add .env to gitignore"
```

---

## 代码质量命令

### `/gsd:review`

来自外部 AI CLI 的跨 AI 同行审查。

| 参数 | 必填 | 描述 |
|------|------|------|
| `--phase N` | **是** | 要审查的 phase 编号 |

| Flag | 描述 |
|------|------|
| `--gemini` | 包含 Gemini CLI 审查 |
| `--claude` | 包含 Claude CLI 审查（独立会话） |
| `--codex` | 包含 Codex CLI 审查 |
| `--all` | 包含所有可用的 CLI |

**产出：** `{phase}-REVIEWS.md` —— 可由 `/gsd:plan-phase --reviews` 消费

```bash
/gsd:review --phase 3 --all
/gsd:review --phase 2 --gemini
```

---

### `/gsd:pr-branch`

通过过滤掉 `.planning/` commit 创建干净的 PR 分支。

| 参数 | 必填 | 描述 |
|------|------|------|
| `target branch` | 否 | 基础分支（默认：`main`） |

**目的：** 审查者只看到代码变更，而非 GSD 规划工件。

```bash
/gsd:pr-branch                     # 针对 main 过滤
/gsd:pr-branch develop             # 针对 develop 过滤
```

---

### `/gsd:audit-uat`

跨 phase 审计所有未完成的 UAT 和验证项目。

**前置条件：** 至少有一个 phase 已执行并有 UAT 或验证
**产出：** 分类审计报告含人工测试计划

```bash
/gsd:audit-uat
```

---

## Backlog 和 Thread 命令

### `/gsd:add-backlog`

使用 999.x 编号将想法添加到 backlog 停车场。

| 参数 | 必填 | 描述 |
|------|------|------|
| `description` | **是** | Backlog 项目描述 |

**999.x 编号** 将 backlog 项目保持在活跃 phase 序列之外。Phase 目录立即创建，以便 `/gsd:discuss-phase` 和 `/gsd:plan-phase` 可以处理它们。

```bash
/gsd:add-backlog "GraphQL API layer"
/gsd:add-backlog "Mobile responsive redesign"
```

---

### `/gsd:review-backlog`

审查并提升 backlog 项目到活跃 milestone。

**每个项目的操作：** 提升（移到活跃序列）、保留（留在 backlog）、移除（删除）。

```bash
/gsd:review-backlog
```

---

### `/gsd:plant-seed`

捕获带触发条件的前瞻性想法 —— 在正确的 milestone 时自动浮现。

| 参数 | 必填 | 描述 |
|------|------|------|
| `idea summary` | 否 | Seed 描述（省略时提示输入） |

Seed 解决 context rot 问题：与其在 Deferred 中放一行没人看的文本，seed 保留完整的 WHY（原因）、WHEN to surface（何时浮现）和指向详情的线索。

**产出：** `.planning/seeds/SEED-NNN-slug.md`
**由谁消费：** `/gsd:new-milestone`（扫描 seeds 并展示匹配项）

```bash
/gsd:plant-seed "Add real-time collaboration when WebSocket infra is in place"
```

---

### `/gsd:thread`

管理跨会话工作的持久化 context thread。

| 参数 | 必填 | 描述 |
|------|------|------|
| （无） | — | 列出所有 threads |
| `name` | — | 按名称恢复已有 thread |
| `description` | — | 创建新 thread |

Thread 是轻量级的跨会话知识存储，适用于跨越多个会话但不属于任何特定 phase 的工作。比 `/gsd:pause-work` 更轻量。

```bash
/gsd:thread                         # 列出所有 threads
/gsd:thread fix-deploy-key-auth     # 恢复 thread
/gsd:thread "Investigate TCP timeout in pasta service"  # 创建新 thread
```

---

## 社区命令

### `/gsd:join-discord`

打开 Discord 社区邀请。

```bash
/gsd:join-discord
```
