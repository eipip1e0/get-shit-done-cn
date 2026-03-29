# GSD 功能参考

> 完整的功能和函数文档及需求。架构详情请参阅 [架构](ARCHITECTURE.md)。命令语法请参阅 [命令参考](COMMANDS.md)。

---

## 目录

- [核心功能](#核心功能)
  - [项目初始化](#1-项目初始化)
  - [Phase 讨论](#2-phase-讨论)
  - [UI 设计合约](#3-ui-设计合约)
  - [Phase 规划](#4-phase-规划)
  - [Phase 执行](#5-phase-执行)
  - [工作验证](#6-工作验证)
  - [UI 审查](#7-ui-审查)
  - [Milestone 管理](#8-milestone-管理)
- [规划功能](#规划功能)
  - [Phase 管理](#9-phase-管理)
  - [快速模式](#10-快速模式)
  - [自主模式](#11-自主模式)
  - [自由格式路由](#12-自由格式路由)
  - [笔记捕获](#13-笔记捕获)
  - [自动推进（Next）](#14-自动推进next)
- [质量保证功能](#质量保证功能)
  - [Nyquist 验证](#15-nyquist-验证)
  - [计划检查](#16-计划检查)
  - [执行后验证](#17-执行后验证)
  - [Node Repair](#18-node-repair)
  - [健康验证](#19-健康验证)
  - [跨 Phase 回归门](#20-跨-phase-回归门)
  - [需求覆盖门](#21-需求覆盖门)
- [Context Engineering 功能](#context-engineering-功能)
  - [Context Window 监控](#22-context-window-监控)
  - [会话管理](#23-会话管理)
  - [会话报告](#24-会话报告)
  - [多 Agent 编排](#25-多-agent-编排)
  - [模型 Profile](#26-模型-profile)
- [Brownfield 功能](#brownfield-功能)
  - [代码库映射](#27-代码库映射)
- [实用功能](#实用功能)
  - [Debug 系统](#28-debug-系统)
  - [Todo 管理](#29-todo-管理)
  - [统计仪表板](#30-统计仪表板)
  - [更新系统](#31-更新系统)
  - [设置管理](#32-设置管理)
  - [测试生成](#33-测试生成)
- [基础设施功能](#基础设施功能)
  - [Git 集成](#34-git-集成)
  - [CLI 工具](#35-cli-工具)
  - [多运行时支持](#36-多运行时支持)
  - [Hook 系统](#37-hook-系统)
  - [开发者画像](#38-开发者画像)
  - [执行加固](#39-执行加固)
  - [验证债务跟踪](#40-验证债务跟踪)
- [v1.27 功能](#v127-功能)
  - [快速模式](#41-快速模式)
  - [跨 AI 同行审查](#42-跨-ai-同行审查)
  - [Backlog 停车场](#43-backlog-停车场)
  - [持久化 Context Thread](#44-持久化-context-thread)
  - [PR 分支过滤](#45-pr-分支过滤)
  - [安全加固](#46-安全加固)
  - [多仓库 Workspace 支持](#47-多仓库-workspace-支持)
  - [讨论审计线索](#48-讨论审计线索)
- [v1.28 功能](#v128-功能)
  - [Forensics](#49-forensics)
  - [Milestone 摘要](#50-milestone-摘要)
  - [Workstream 命名空间](#51-workstream-命名空间)
  - [Manager 仪表板](#52-manager-仪表板)
  - [Assumptions 讨论模式](#53-assumptions-讨论模式)
  - [UI Phase 自动检测](#54-ui-phase-自动检测)
  - [多运行时安装器选择](#55-多运行时安装器选择)

---

## 核心功能

### 1. 项目初始化

**命令：** `/gsd:new-project [--auto @file.md]`

**目的：** 将用户的想法转化为完全结构化的项目，包含研究、范围化需求和分阶段 roadmap。

**需求：**
- REQ-INIT-01：系统必须进行自适应提问，直到项目范围完全理解
- REQ-INIT-02：系统必须生成并行研究 agent 调查领域生态
- REQ-INIT-03：系统必须将需求提取为 v1（必须有）、v2（未来）和超出范围的类别
- REQ-INIT-04：系统必须生成带有需求可追溯性的分阶段 roadmap
- REQ-INIT-05：系统必须在继续之前要求用户批准 roadmap
- REQ-INIT-06：当 `.planning/PROJECT.md` 已存在时，系统必须防止重新初始化
- REQ-INIT-07：系统必须支持 `--auto @file.md` flag 以跳过交互式提问并从文档提取

**产出：**
| 工件 | 描述 |
|------|------|
| `PROJECT.md` | 项目愿景、约束、技术决策、演化规则 |
| `REQUIREMENTS.md` | 带有唯一 ID（REQ-XX）的范围化需求 |
| `ROADMAP.md` | 含状态跟踪和需求映射的 phase 分解 |
| `STATE.md` | 初始项目状态，含位置、决策、指标 |
| `config.json` | Workflow 配置 |
| `research/SUMMARY.md` | 综合的领域研究 |
| `research/STACK.md` | 技术栈调查 |
| `research/FEATURES.md` | 功能实现模式 |
| `research/ARCHITECTURE.md` | 架构模式和权衡 |
| `research/PITFALLS.md` | 常见故障模式和缓解措施 |

**流程：**
1. **提问** —— 由 "dream extraction" 哲学引导的自适应提问（而非需求收集）
2. **研究** —— 4 个并行 researcher agent 调查 stack、功能、架构和 pitfalls
3. **综合** —— Research synthesizer 将发现合并为 SUMMARY.md
4. **需求** —— 从用户回答 + 研究中提取，按范围分类
5. **Roadmap** —— 映射到需求的 phase 分解，粒度设置控制 phase 数量

**功能需求：**
- 提问根据检测到的项目类型（web app、CLI、移动端、API 等）自适应
- Research agent 具有 Web 搜索能力以获取当前生态信息
- 粒度设置控制 phase 数量：`coarse`（3-5）、`standard`（5-8）、`fine`（8-12）
- `--auto` 模式从提供的文档中提取所有信息，无需交互式提问
- 如果存在，加载现有代码库上下文（来自 `/gsd:map-codebase`）

---

### 2. Phase 讨论

**命令：** `/gsd:discuss-phase [N] [--auto] [--batch]`

**目的：** 在研究和规划开始之前捕获用户的实现偏好和决策。消除导致 AI 猜测的灰色地带。

**需求：**
- REQ-DISC-01：系统必须分析 phase 范围并识别决策区域（灰色地带）
- REQ-DISC-02：系统必须按类型分类灰色地带（视觉、API、内容、组织等）
- REQ-DISC-03：系统必须仅询问先前 CONTEXT.md 文件中未回答的问题
- REQ-DISC-04：系统必须将决策持久化到 `{phase}-CONTEXT.md` 并附规范引用
- REQ-DISC-05：系统必须支持 `--auto` flag 自动选择推荐默认值
- REQ-DISC-06：系统必须支持 `--batch` flag 进行分组问题采集
- REQ-DISC-07：系统必须在识别灰色地带之前侦察相关源文件（代码感知的讨论）

**产出：** `{padded_phase}-CONTEXT.md` —— 输入到研究和规划的用户偏好

**灰色地带类别：**
| 类别 | 示例决策 |
|------|---------|
| 视觉功能 | 布局、密度、交互、空状态 |
| API/CLI | 响应格式、flags、错误处理、详细程度 |
| 内容系统 | 结构、语气、深度、流程 |
| 组织 | 分组标准、命名、重复项、例外 |

---

### 3. UI 设计合约

**命令：** `/gsd:ui-phase [N]`

**目的：** 在规划前锁定设计决策，使 phase 中的所有组件共享一致的视觉标准。

**需求：**
- REQ-UI-01：系统必须检测现有设计系统状态（shadcn components.json、Tailwind 配置、tokens）
- REQ-UI-02：系统必须仅询问未回答的设计合约问题
- REQ-UI-03：系统必须根据 6 个维度验证（文案、视觉、颜色、排版、间距、Registry 安全）
- REQ-UI-04：如果验证返回 BLOCKED，系统必须进入修订循环（最多 2 次迭代）
- REQ-UI-05：系统必须为没有 `components.json` 的 React/Next.js/Vite 项目提供 shadcn 初始化
- REQ-UI-06：系统必须对第三方 shadcn registry 强制执行安全门

**产出：** `{padded_phase}-UI-SPEC.md` —— 由 executor 消费的设计合约

**6 个验证维度：**
1. **文案** —— CTA 标签、空状态、错误消息
2. **视觉** —— 焦点、视觉层次、图标可访问性
3. **颜色** —— 强调色使用纪律、60/30/10 合规
4. **排版** —— 字体大小/粗细约束遵守
5. **间距** —— 网格对齐、token 一致性
6. **Registry 安全** —— 第三方组件检查要求

**shadcn 集成：**
- 检测 React/Next.js/Vite 项目中缺失的 `components.json`
- 引导用户完成 `ui.shadcn.com/create` 预设配置
- 预设字符串成为可在各 phase 间复现的规划工件
- 安全门要求在使用第三方组件前运行 `npx shadcn view` 和 `npx shadcn diff`

---

### 4. Phase 规划

**命令：** `/gsd:plan-phase [N] [--auto] [--skip-research] [--skip-verify]`

**目的：** 研究实现领域并产出经过验证的原子执行计划。

**需求：**
- REQ-PLAN-01：系统必须生成 phase researcher 调查实现方法
- REQ-PLAN-02：系统必须产出每个含 2-3 个任务的计划，大小适配单个 context window
- REQ-PLAN-03：系统必须将计划构建为含 `<task>` 元素的 XML，包含 `name`、`files`、`action`、`verify` 和 `done` 字段
- REQ-PLAN-04：每个计划必须包含 `read_first` 和 `acceptance_criteria` 部分
- REQ-PLAN-05：除非设置 `--skip-verify`，系统必须运行 plan checker 验证循环（最多 3 次迭代）
- REQ-PLAN-06：系统必须支持 `--skip-research` flag 跳过研究阶段
- REQ-PLAN-07：如果检测到前端 phase 且不存在 UI-SPEC.md，系统必须提示运行 `/gsd:ui-phase`（UI 安全门）
- REQ-PLAN-08：当 `workflow.nyquist_validation` 启用时，系统必须包含 Nyquist 验证映射
- REQ-PLAN-09：规划完成前，系统必须验证所有 phase 需求都至少被一个计划覆盖（需求覆盖门）

**产出：**
| 工件 | 描述 |
|------|------|
| `{phase}-RESEARCH.md` | 生态研究发现 |
| `{phase}-{N}-PLAN.md` | 原子执行计划（每个含 2-3 个任务） |
| `{phase}-VALIDATION.md` | 测试覆盖映射（Nyquist 层） |

**计划结构（XML）：**
```xml
<task type="auto">
  <name>Create login endpoint</name>
  <files>src/app/api/auth/login/route.ts</files>
  <action>
    Use jose for JWT. Validate credentials against users table.
    Return httpOnly cookie on success.
  </action>
  <verify>curl -X POST localhost:3000/api/auth/login returns 200 + Set-Cookie</verify>
  <done>Valid credentials return cookie, invalid return 401</done>
</task>
```

**Plan Checker 验证（8 个维度）：**
1. 需求覆盖 —— 计划处理所有 phase 需求
2. 任务原子性 —— 每个任务可独立提交
3. 依赖排序 —— 任务顺序正确
4. 文件范围 —— 计划之间无过多文件重叠
5. 验证命令 —— 每个任务有可测试的完成标准
6. 上下文适配 —— 任务适配单个 context window
7. 缺口检测 —— 无缺失的实现步骤
8. Nyquist 合规 —— 任务有自动化的验证命令（启用时）

---

### 5. Phase 执行

**命令：** `/gsd:execute-phase <N>`

**目的：** 使用基于 wave 的并行化执行 phase 中的所有计划，每个 executor 使用全新的 context window。

**需求：**
- REQ-EXEC-01：系统必须分析计划依赖关系并分组为执行 wave
- REQ-EXEC-02：系统必须在每个 wave 内并行生成独立计划
- REQ-EXEC-03：系统必须为每个 executor 提供全新的 context window（200K tokens）
- REQ-EXEC-04：系统必须为每个任务产生原子 git commit
- REQ-EXEC-05：系统必须为每个完成的计划产出 SUMMARY.md
- REQ-EXEC-06：系统必须运行执行后验证器检查 phase 目标是否达成
- REQ-EXEC-07：系统必须支持 git 分支策略（`none`、`phase`、`milestone`）
- REQ-EXEC-08：任务验证失败时，系统必须调用 node repair 操作符（启用时）
- REQ-EXEC-09：验证前，系统必须运行先前 phase 的测试套件以捕获跨 phase 回归

**产出：**
| 工件 | 描述 |
|------|------|
| `{phase}-{N}-SUMMARY.md` | 每个计划的执行结果 |
| `{phase}-VERIFICATION.md` | 执行后验证报告 |
| Git commit | 每个任务的原子 commit |

**Wave 执行：**
- 无依赖的计划 → Wave 1（并行）
- 依赖 Wave 1 的计划 → Wave 2（并行，等待 Wave 1）
- 持续到所有计划完成
- 文件冲突在同一 wave 内强制顺序执行

**Executor 能力：**
- 读取含完整任务指令的 PLAN.md
- 可访问 PROJECT.md、STATE.md、CONTEXT.md、RESEARCH.md
- 以结构化 commit message 为每个任务进行原子 commit
- 在并行执行期间对 commit 使用 `--no-verify` 以避免构建锁竞争
- 处理 checkpoint 类型：`auto`、`checkpoint:human-verify`、`checkpoint:decision`、`checkpoint:human-action`
- 在 SUMMARY.md 中报告与计划的偏差

**并行安全：**
- **Pre-commit hooks**：并行 agent 跳过（`--no-verify`），orchestrator 在每个 wave 后运行一次
- **STATE.md 锁**：文件级 lockfile 防止跨 agent 的并发写入损坏

---

### 6. 工作验证

**命令：** `/gsd:verify-work [N]`

**目的：** 用户验收测试 —— 引导用户逐个测试每个交付物并自动诊断失败。

**需求：**
- REQ-VERIFY-01：系统必须从 phase 中提取可测试的交付物
- REQ-VERIFY-02：系统必须逐个呈现交付物供用户确认
- REQ-VERIFY-03：系统必须生成 debug agent 自动诊断失败
- REQ-VERIFY-04：系统必须为已识别的问题创建修复计划
- REQ-VERIFY-05：对于修改服务器/数据库/seed/启动文件的 phase，系统必须注入冷启动冒烟测试
- REQ-VERIFY-06：系统必须产出含通过/失败结果的 UAT.md

**产出：** `{phase}-UAT.md` —— 用户验收测试结果，以及发现问题时的修复计划

---

### 6.5. Ship

**命令：** `/gsd:ship [N] [--draft]`

**目的：** 桥接本地完成 → 合并 PR。验证通过后，推送分支，从规划工件创建带自动生成 body 的 PR，可选触发审查，并在 STATE.md 中跟踪。

**需求：**
- REQ-SHIP-01：系统必须在发布前验证 phase 已通过验证
- REQ-SHIP-02：系统必须通过 `gh` CLI 推送分支并创建 PR
- REQ-SHIP-03：系统必须从 SUMMARY.md、VERIFICATION.md 和 REQUIREMENTS.md 自动生成 PR body
- REQ-SHIP-04：系统必须用发布状态和 PR 编号更新 STATE.md
- REQ-SHIP-05：系统必须支持 `--flag` flag 创建草稿 PR

**前置条件：** Phase 已验证，`gh` CLI 已安装并认证，工作在功能分支上

**产出：** 带有丰富 body 的 GitHub PR，STATE.md 已更新

---

### 7. UI 审查

**命令：** `/gsd:ui-review [N]`

**目的：** 对已实现的前端代码进行回顾性 6 柱视觉审计。可独立用于任何项目。

**需求：**
- REQ-UIREVIEW-01：系统必须对 6 个柱各打 1-4 分
- REQ-UIREVIEW-02：系统必须通过 Playwright CLI 截图到 `.planning/ui-reviews/`
- REQ-UIREVIEW-03：系统必须为截图目录创建 `.gitignore`
- REQ-UIREVIEW-04：系统必须识别前 3 个优先修复项
- REQ-UIREVIEW-05：系统必须可独立使用（无需 UI-SPEC.md），使用抽象质量标准

**6 个审计柱（1-4 分）：**
1. **文案** —— CTA 标签、空状态、错误状态
2. **视觉** —— 焦点、视觉层次、图标可访问性
3. **颜色** —— 强调色使用纪律、60/30/10 合规
4. **排版** —— 字体大小/粗细约束遵守
5. **间距** —— 网格对齐、token 一致性
6. **体验设计** —— 加载/错误/空状态覆盖

**产出：** `{padded_phase}-UI-REVIEW.md` —— 评分和优先修复项

---

### 8. Milestone 管理

**命令：** `/gsd:audit-milestone`、`/gsd:complete-milestone`、`/gsd:new-milestone [name]`

**目的：** 验证 milestone 完成、归档、打 tag 发布，并开始下一个开发周期。

**需求：**
- REQ-MILE-01：审计必须验证所有 milestone 需求已满足
- REQ-MILE-02：审计必须检测 stub、占位实现和未测试代码
- REQ-MILE-03：审计必须检查跨 phase 的 Nyquist 验证合规
- REQ-MILE-04：完成必须将 milestone 数据归档到 MILESTONES.md
- REQ-MILE-05：完成必须提供 git tag 创建
- REQ-MILE-06：完成必须为分支策略提供 squash merge 或带历史合并
- REQ-MILE-07：完成必须清理 UI 审查截图
- REQ-MILE-08：新 milestone 必须遵循与 new-project 相同的流程（提问 → 研究 → 需求 → roadmap）
- REQ-MILE-09：新 milestone 不得重置现有 workflow 配置

**缺口关闭：** `/gsd:plan-milestone-gaps` 创建 phase 以关闭审计发现的缺口。

---

## 规划功能

### 9. Phase 管理

**命令：** `/gsd:add-phase`、`/gsd:insert-phase [N]`、`/gsd:remove-phase [N]`

**目的：** 开发过程中的动态 roadmap 修改。

**需求：**
- REQ-PHASE-01：Add 必须在当前 roadmap 末尾追加新 phase
- REQ-PHASE-02：Insert 必须使用十进制编号（如 3.1）在现有 phase 之间
- REQ-PHASE-03：Remove 必须重新编号所有后续 phase
- REQ-PHASE-04：Remove 必须防止移除已执行的 phase
- REQ-PHASE-05：所有操作必须更新 ROADMAP.md 并创建/移除 phase 目录

---

### 10. 快速模式

**命令：** `/gsd:quick [--full] [--discuss] [--research]`

**目的：** 临时任务执行，享有 GSD 保证但路径更快。

**需求：**
- REQ-QUICK-01：系统必须接受自由格式的任务描述
- REQ-QUICK-02：系统必须使用与完整 workflow 相同的 planner + executor agent
- REQ-QUICK-03：系统默认跳过研究、plan checker 和 verifier
- REQ-QUICK-04：`--full` flag 必须启用计划检查（最多 2 次迭代）和执行后验证
- REQ-QUICK-05：`--discuss` flag 必须运行轻量级规划前讨论
- REQ-QUICK-06：`--research` flag 必须在规划前生成聚焦的研究 agent
- REQ-QUICK-07：Flags 必须可组合（`--discuss --research --full`）
- REQ-QUICK-08：系统必须在 `.planning/quick/YYMMDD-xxx-slug/` 中跟踪快速任务
- REQ-QUICK-09：系统必须为快速任务执行产出原子 commit

---

### 11. 自主模式

**命令：** `/gsd:autonomous [--from N]`

**目的：** 自主运行所有剩余 phase —— 每个 phase 执行 discuss → plan → execute。

**需求：**
- REQ-AUTO-01：系统必须按 roadmap 顺序迭代所有未完成的 phase
- REQ-AUTO-02：系统必须对每个 phase 运行 discuss → plan → execute
- REQ-AUTO-03：系统必须在明确的用户决策处暂停（灰色地带接受、阻塞项、验证）
- REQ-AUTO-04：系统在每个 phase 后必须重新读取 ROADMAP.md 以捕获动态插入的 phase
- REQ-AUTO-05：`--from N` flag 必须从特定 phase 编号开始

---

### 12. 自由格式路由

**命令：** `/gsd:do`

**目的：** 分析自由格式文本并路由到适当的 GSD 命令。

**需求：**
- REQ-DO-01：系统必须从自然语言输入解析用户意图
- REQ-DO-02：系统必须将意图映射到最佳匹配的 GSD 命令
- REQ-DO-03：系统必须在执行前与用户确认路由
- REQ-DO-04：系统必须对有项目和无项目上下文进行不同处理

---

### 13. 笔记捕获

**命令：** `/gsd:note`

**目的：** 零摩擦想法捕获，不中断 workflow。追加带时间戳的 note、列出所有 note，或将 note 提升为结构化 todo。

**需求：**
- REQ-NOTE-01：系统必须用单次 Write 调用保存带时间戳的 note 文件
- REQ-NOTE-02：系统必须支持 `list` 子命令显示项目和全局范围的所有 notes
- REQ-NOTE-03：系统必须支持 `promote N` 子命令将 note 转换为结构化 todo
- REQ-NOTE-04：系统必须支持 `--global` flag 进行全局范围操作
- REQ-NOTE-05：系统不得使用 Task、AskUserQuestion 或 Bash —— 仅内联运行

---

### 14. 自动推进（Next）

**命令：** `/gsd:next`

**目的：** 自动检测当前项目状态并推进到下一个逻辑 workflow 步骤，无需记住你在哪个 phase/步骤。

**需求：**
- REQ-NEXT-01：系统必须读取 STATE.md、ROADMAP.md 和 phase 目录以确定当前位置
- REQ-NEXT-02：系统必须检测需要 discuss、plan、execute 还是 verify
- REQ-NEXT-03：系统必须自动调用正确的命令
- REQ-NEXT-04：如果没有项目，系统必须建议 `/gsd:new-project`
- REQ-NEXT-05：所有 phase 完成后，系统必须建议 `/gsd:complete-milestone`

**状态检测逻辑：**
| 状态 | 操作 |
|------|------|
| 无 `.planning/` 目录 | 建议 `/gsd:new-project` |
| Phase 无 CONTEXT.md | 运行 `/gsd:discuss-phase` |
| Phase 无 PLAN.md 文件 | 运行 `/gsd:plan-phase` |
| Phase 有计划但无 SUMMARY.md | 运行 `/gsd:execute-phase` |
| Phase 已执行但无 VERIFICATION.md | 运行 `/gsd:verify-work` |
| 所有 phase 完成 | 建议 `/gsd:complete-milestone` |

---

## 质量保证功能

### 15. Nyquist 验证

**目的：** 在任何代码编写之前，将自动化测试覆盖映射到 phase 需求。以 Nyquist 采样定理命名 —— 确保每个需求都存在反馈信号。

**需求：**
- REQ-NYQ-01：系统必须在 plan-phase 研究期间检测现有测试基础设施
- REQ-NYQ-02：系统必须将每个需求映射到特定的测试命令
- REQ-NYQ-03：系统必须识别 Wave 0 任务（实现前需要的测试脚手架）
- REQ-NYQ-04：Plan checker 必须将 Nyquist 合规作为第 8 个验证维度
- REQ-NYQ-05：系统必须支持通过 `/gsd:validate-phase` 进行回顾性验证
- REQ-NYQ-06：系统可通过 `workflow.nyquist_validation: false` 禁用

**产出：** `{phase}-VALIDATION.md` —— 测试覆盖合约

**回顾性验证（`/gsd:validate-phase [N]`）：**
- 扫描实现并将需求映射到测试
- 识别需求缺乏自动验证的缺口
- 生成 auditor 创建测试（最多 3 次尝试）
- 永不修改实现代码 —— 仅修改测试文件和 VALIDATION.md
- 将实现 bug 标记为需用户处理的升级事项

---

### 16. 计划检查

**目的：** 在执行前进行目标逆向验证，确保计划能达成 phase 目标。

**需求：**
- REQ-PLANCK-01：系统必须根据 8 个质量维度验证计划
- REQ-PLANCK-02：系统必须循环最多 3 次迭代直到计划通过
- REQ-PLANCK-03：系统必须对失败产出具体、可操作的反馈
- REQ-PLANCK-04：系统可通过 `workflow.plan_check: false` 禁用

---

### 17. 执行后验证

**目的：** 自动化检查代码库是否交付了 phase 所承诺的内容。

**需求：**
- REQ-POSTVER-01：系统必须根据 phase 目标检查，而非仅检查任务完成度
- REQ-POSTVER-02：系统必须产出含通过/失败分析的 VERIFICATION.md
- REQ-POSTVER-03：系统必须记录问题供 `/gsd:verify-work` 处理
- REQ-POSTVER-04：系统可通过 `workflow.verifier: false` 禁用

---

### 18. Node Repair

**目的：** 执行期间任务验证失败时的自主恢复。

**需求：**
- REQ-REPAIR-01：系统必须分析失败并选择一种策略：RETRY、DECOMPOSE 或 PRUNE
- REQ-REPAIR-02：RETRY 必须用具体调整进行尝试
- REQ-REPAIR-03：DECOMPOSE 必须将任务分解为更小的可验证子步骤
- REQ-REPAIR-04：PRUNE 必须移除不可实现的任务并升级给用户
- REQ-REPAIR-05：系统必须尊重修复预算（默认：每个任务 2 次尝试）
- REQ-REPAIR-06：系统可通过 `workflow.node_repair_budget` 和 `workflow.node_repair` 配置

---

### 19. 健康验证

**命令：** `/gsd:health [--repair]`

**目的：** 验证 `.planning/` 目录完整性并自动修复问题。

**需求：**
- REQ-HEALTH-01：系统必须检查缺失的必需文件
- REQ-HEALTH-02：系统必须验证配置一致性
- REQ-HEALTH-03：系统必须检测无摘要的孤立计划
- REQ-HEALTH-04：系统必须检查 phase 编号和 roadmap 同步
- REQ-HEALTH-05：`--repair` flag 必须自动修复可恢复的问题

---

### 20. 跨 Phase 回归门

**目的：** 通过执行后运行先前 phase 的测试套件，防止回归在 phase 间累积。

**需求：**
- REQ-REGR-01：phase 执行后，系统必须运行所有已完成的先前 phase 的测试套件
- REQ-REGR-02：系统必须将任何测试失败报告为跨 phase 回归
- REQ-REGR-03：回归必须在执行后验证之前浮现
- REQ-REGR-04：系统必须识别哪个先前 phase 的测试被破坏

**时机：** 在 `/gsd:execute-phase` 期间 verifier 步骤之前自动运行。

---

### 21. 需求覆盖门

**目的：** 在规划完成前确保所有 phase 需求都被至少一个计划覆盖。

**需求：**
- REQ-COVGATE-01：系统必须从 ROADMAP.md 提取分配给该 phase 的所有需求 ID
- REQ-COVGATE-02：系统必须验证每个需求出现在至少一个 PLAN.md 中
- REQ-COVGATE-03：未覆盖的需求必须阻止规划完成
- REQ-COVGATE-04：系统必须报告哪些特定需求缺少计划覆盖

**时机：** 在 `/gsd:plan-phase` 的 plan checker 循环结束时自动运行。

---

## Context Engineering 功能

### 22. Context Window 监控

**目的：** 通过在 context 不足时提醒用户和 agent，防止 context rot。

**需求：**
- REQ-CTX-01：Statusline 必须向用户显示 context 使用百分比
- REQ-CTX-02：Context monitor 必须在剩余 ≤35% 时注入面向 agent 的警告（WARNING）
- REQ-CTX-03：Context monitor 必须在剩余 ≤25% 时注入面向 agent 的警告（CRITICAL）
- REQ-CTX-04：警告必须防抖（重复警告之间需 5 次工具使用）
- REQ-CTX-05：严重程度升级（WARNING→CRITICAL）必须绕过防抖
- REQ-CTX-06：Context monitor 必须区分 GSD 活跃和非 GSD 活跃项目
- REQ-CTX-07：警告必须是建议性的，从不发出覆盖用户偏好的强制命令
- REQ-CTX-08：所有 hooks 必须静默失败，从不阻止工具执行

**架构：** 两部分桥接系统：
1. Statusline 将指标写入 `/tmp/claude-ctx-{session}.json`
2. Context monitor 读取指标并注入 `additionalContext` 警告

---

### 23. 会话管理

**命令：** `/gsd:pause-work`、`/gsd:resume-work`、`/gsd:progress`

**目的：** 在 context 重置和会话之间维护项目连续性。

**需求：**
- REQ-SESSION-01：Pause 必须将当前位置和下一步保存到 `continue-here.md` 和结构化的 `HANDOFF.json`
- REQ-SESSION-02：Resume 必须从 HANDOFF.json（首选）或状态文件（回退）恢复完整项目上下文
- REQ-SESSION-03：Progress 必须显示当前位置、下一步和整体完成度
- REQ-SESSION-04：Progress 必须读取所有状态文件（STATE.md、ROADMAP.md、phase 目录）
- REQ-SESSION-05：所有会话操作必须在 `/clear`（context 重置）后正常工作
- REQ-SESSION-06：HANDOFF.json 必须包含阻塞项、待处理的人工操作和进行中的任务状态
- REQ-SESSION-07：Resume 必须在会话开始时立即浮现人工操作和阻塞项

---

### 24. 会话报告

**命令：** `/gsd:session-report`

**目的：** 生成结构化的会话后摘要文档，捕获执行的工作、取得的成果和预估的资源使用。

**需求：**
- REQ-REPORT-01：系统必须从 STATE.md、git log 和计划/摘要文件收集数据
- REQ-REPORT-02：系统必须包含完成的 commit、执行的计划和推进的 phase
- REQ-REPORT-03：系统必须根据会话活动估算 token 使用和成本
- REQ-REPORT-04：系统必须包含活跃的阻塞项和已做的决策
- REQ-REPORT-05：系统必须推荐后续步骤

**产出：** `.planning/reports/SESSION_REPORT.md`

**报告部分：**
- 会话概览（持续时间、milestone、phase）
- 执行的工作（commits、计划、phase）
- 成果和交付物
- 阻塞项和决策
- 资源估算（tokens、成本）
- 后续步骤建议

---

### 25. 多 Agent 编排

**目的：** 协调专业 agent，为每个任务提供全新的 context window。

**需求：**
- REQ-ORCH-01：每个 agent 必须获得全新的 context window
- REQ-ORCH-02：Orchestrator 必须是轻量级的 —— 生成 agent、收集结果、路由下一步
- REQ-ORCH-03：上下文负载必须包含所有相关的项目工件
- REQ-ORCH-04：并行 agent 必须真正独立（无共享可变状态）
- REQ-ORCH-05：agent 结果必须在 orchestrator 处理之前写入磁盘
- REQ-ORCH-06：失败的 agent 必须被检测（抽查实际输出 vs 报告的失败）

---

### 26. 模型 Profile

**命令：** `/gsd:set-profile <quality|balanced|budget|inherit>`

**目的：** 控制每个 agent 使用的 AI 模型，平衡质量和成本。

**需求：**
- REQ-MODEL-01：系统必须支持 4 种 profile：`quality`、`balanced`、`budget`、`inherit`
- REQ-MODEL-02：每个 profile 必须为每个 agent 定义模型 tier（参见 profile 表）
- REQ-MODEL-03：每个 agent 的覆盖必须优先于 profile
- REQ-MODEL-04：`inherit` profile 必须延用运行时的当前模型选择
- REQ-MODEL-04a：运行非 Anthropic provider（OpenRouter、本地模型）时必须使用 `inherit` profile，以避免意外的 API 费用
- REQ-MODEL-05：Profile 切换必须是编程式的（脚本而非 LLM 驱动）
- REQ-MODEL-06：模型解析必须每次编排进行一次，而非每次生成

**Profile 分配：**

| Agent | `quality` | `balanced` | `budget` | `inherit` |
|-------|-----------|------------|----------|-----------|
| gsd-planner | Opus | Opus | Sonnet | Inherit |
| gsd-roadmapper | Opus | Sonnet | Sonnet | Inherit |
| gsd-executor | Opus | Sonnet | Sonnet | Inherit |
| gsd-phase-researcher | Opus | Sonnet | Haiku | Inherit |
| gsd-project-researcher | Opus | Sonnet | Haiku | Inherit |
| gsd-research-synthesizer | Sonnet | Sonnet | Haiku | Inherit |
| gsd-debugger | Opus | Sonnet | Sonnet | Inherit |
| gsd-codebase-mapper | Sonnet | Haiku | Haiku | Inherit |
| gsd-verifier | Sonnet | Sonnet | Haiku | Inherit |
| gsd-plan-checker | Sonnet | Sonnet | Haiku | Inherit |
| gsd-integration-checker | Sonnet | Sonnet | Haiku | Inherit |
| gsd-nyquist-auditor | Sonnet | Sonnet | Haiku | Inherit |

---

## Brownfield 功能

### 27. 代码库映射

**命令：** `/gsd:map-codebase [area]`

**目的：** 在开始新项目之前分析现有代码库，让 GSD 了解已有内容。

**需求：**
- REQ-MAP-01：系统必须为每个分析区域生成并行 mapper agent
- REQ-MAP-02：系统必须在 `.planning/codebase/` 中产出结构化文档
- REQ-MAP-03：系统必须检测：技术栈、架构模式、编码规范、关注点
- REQ-MAP-04：后续的 `/gsd:new-project` 必须加载代码库映射并将问题聚焦于新增内容
- REQ-MAP-05：可选的 `[area]` 参数必须将映射范围限定到特定区域

**产出：**
| 文档 | 内容 |
|------|------|
| `STACK.md` | 语言、框架、数据库、基础设施 |
| `ARCHITECTURE.md` | 模式、分层、数据流、边界 |
| `CONVENTIONS.md` | 命名、文件组织、代码风格、测试模式 |
| `CONCERNS.md` | 技术债务、安全问题、性能瓶颈 |
| `STRUCTURE.md` | 目录布局和文件组织 |
| `TESTING.md` | 测试基础设施、覆盖率、模式 |
| `INTEGRATIONS.md` | 外部服务、API、第三方依赖 |

---

## 实用功能

### 28. Debug 系统

**命令：** `/gsd:debug [description]`

**目的：** 带持久化状态的系统化调试，跨 context 重置。

**需求：**
- REQ-DEBUG-01：系统必须在 `.planning/debug/` 中创建 debug 会话文件
- REQ-DEBUG-02：系统必须跟踪假设、证据和已排除的理论
- REQ-DEBUG-03：系统必须持久化状态，使调试在 context 重置后仍然存在
- REQ-DEBUG-04：标记为已解决前必须要求人工验证
- REQ-DEBUG-05：已解决的会话必须追加到 `.planning/debug/knowledge-base.md`
- REQ-DEBUG-06：新 debug 会话时必须查阅 knowledge base 以防止重复调查

**Debug 会话状态：** `gathering` → `investigating` → `fixing` → `verifying` → `awaiting_human_verify` → `resolved`

---

### 29. Todo 管理

**命令：** `/gsd:add-todo [desc]`、`/gsd:check-todos`

**目的：** 在会话中捕获想法和任务以备后用。

**需求：**
- REQ-TODO-01：系统必须从当前对话上下文中捕获 todo
- REQ-TODO-02：Todos 必须存储在 `.planning/todos/pending/` 中
- REQ-TODO-03：已完成的 todo 必须移到 `.planning/todos/done/` 中
- REQ-TODO-04：Check-todos 必须列出所有待处理项目并可选择处理其中一个

---

### 30. 统计仪表板

**命令：** `/gsd:stats`

**目的：** 显示项目指标 —— phase、计划、需求、git 历史和时间线。

**需求：**
- REQ-STATS-01：系统必须显示 phase/plan 完成计数
- REQ-STATS-02：系统必须显示需求覆盖
- REQ-STATS-03：系统必须显示 git commit 指标
- REQ-STATS-04：系统必须支持多种输出格式（json、table、bar）

---

### 31. 更新系统

**命令：** `/gsd:update`

**目的：** 带 changelog 预览的 GSD 更新。

**需求：**
- REQ-UPDATE-01：系统必须通过 npm 检查新版本
- REQ-UPDATE-02：系统必须在更新前显示新版本的 changelog
- REQ-UPDATE-03：系统必须是运行时感知的，并定位正确的目录
- REQ-UPDATE-04：系统必须将本地修改的文件备份到 `gsd-local-patches/`
- REQ-UPDATE-05：`/gsd:reapply-patches` 必须在更新后恢复本地修改

---

### 32. 设置管理

**命令：** `/gsd:settings`

**目的：** 交互式配置 workflow 开关和 model profile。

**需求：**
- REQ-SETTINGS-01：系统必须呈现当前设置和切换选项
- REQ-SETTINGS-02：系统必须更新 `.planning/config.json`
- REQ-SETTINGS-03：系统必须支持保存为全局默认值（`~/.gsd/defaults.json`）

**可配置设置：**
| 设置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `mode` | enum | `interactive` | `interactive` 或 `yolo`（自动批准） |
| `granularity` | enum | `standard` | `coarse`、`standard` 或 `fine` |
| `model_profile` | enum | `balanced` | `quality`、`balanced`、`budget` 或 `inherit` |
| `workflow.research` | boolean | `true` | 规划前的领域研究 |
| `workflow.plan_check` | boolean | `true` | 计划验证循环 |
| `workflow.verifier` | boolean | `true` | 执行后验证 |
| `workflow.auto_advance` | boolean | `false` | 自动链式 discuss→plan→execute |
| `workflow.nyquist_validation` | boolean | `true` | Nyquist 测试覆盖映射 |
| `workflow.ui_phase` | boolean | `true` | UI 设计合约生成 |
| `workflow.ui_safety_gate` | boolean | `true` | 为前端 phase 提示 ui-phase |
| `workflow.node_repair` | boolean | `true` | 自主任务修复 |
| `workflow.node_repair_budget` | number | `2` | 每个任务的最大修复尝试次数 |
| `planning.commit_docs` | boolean | `true` | 将 `.planning/` 文件提交到 git |
| `planning.search_gitignored` | boolean | `false` | 在搜索中包含 gitignored 文件 |
| `parallelization.enabled` | boolean | `true` | 同时运行独立计划 |
| `git.branching_strategy` | enum | `none` | `none`、`phase` 或 `milestone` |

---

### 33. 测试生成

**命令：** `/gsd:add-tests [N]`

**目的：** 根据 UAT 标准和实现为已完成的 phase 生成测试。

**需求：**
- REQ-TEST-01：系统必须分析已完成的 phase 实现
- REQ-TEST-02：系统必须根据 UAT 标准和验收标准生成测试
- REQ-TEST-03：系统必须使用现有测试基础设施模式

---

## 基础设施功能

### 34. Git 集成

**目的：** 原子 commit、分支策略和干净的历史管理。

**需求：**
- REQ-GIT-01：每个任务必须有自己独立的原子 commit
- REQ-GIT-02：Commit message 必须遵循结构化格式：`type(scope): description`
- REQ-GIT-03：系统必须支持 3 种分支策略：`none`、`phase`、`milestone`
- REQ-GIT-04：Phase 策略必须为每个 phase 创建一个分支
- REQ-GIT-05：Milestone 策略必须为每个 milestone 创建一个分支
- REQ-GIT-06：Complete-milestone 必须提供 squash merge（推荐）或带历史合并
- REQ-GIT-07：系统必须尊重 `.planning/` 文件的 `commit_docs` 设置
- REQ-GIT-08：系统必须自动检测 `.planning/` 在 `.gitignore` 中并跳过 commit

**Commit 格式：**
```
type(phase-plan): description

# 示例：
docs(08-02): complete user registration plan
feat(08-02): add email confirmation flow
fix(03-01): correct auth token expiry
```

---

### 35. CLI 工具

**目的：** 面向 workflow 和 agent 的编程工具，替代重复的内联 bash 模式。

**需求：**
- REQ-CLI-01：系统必须为 state、config、phase、roadmap 操作提供原子命令
- REQ-CLI-02：系统必须提供复合 `init` 命令，为每个 workflow 加载全部上下文
- REQ-CLI-03：系统必须支持 `--raw` flag 用于机器可读输出
- REQ-CLI-04：系统必须支持 `--cwd` flag 用于沙箱化 subagent 操作
- REQ-CLI-05：所有操作在 Windows 上必须使用正斜杠路径

**命令分类：** State（11 个子命令）、Phase（5）、Roadmap（3）、Verify（8）、Template（2）、Frontmatter（4）、Scaffold（4）、Init（12）、Validate（2）、Progress、Stats、Todo

---

### 36. 多运行时支持

**目的：** 跨 6 种不同的 AI 编码 agent 运行时运行 GSD。

**需求：**
- REQ-RUNTIME-01：系统必须支持 Claude Code、OpenCode、Gemini CLI、Codex、Copilot、Antigravity
- REQ-RUNTIME-02：安装器必须按运行时转换内容（工具名称、路径、frontmatter）
- REQ-RUNTIME-03：安装器必须支持交互和非交互（`--claude --global`）模式
- REQ-RUNTIME-04：安装器必须支持全局和本地安装
- REQ-RUNTIME-05：卸载必须干净移除所有 GSD 文件，不影响其他配置
- REQ-RUNTIME-06：安装器必须处理平台差异（Windows、macOS、Linux、WSL、Docker）

**运行时转换：**

| 方面 | Claude Code | OpenCode | Gemini | Codex | Copilot | Antigravity |
|------|------------|----------|--------|-------|---------|-------------|
| 命令 | 斜杠命令 | 斜杠命令 | 斜杠命令 | Skills（TOML） | 斜杠命令 | Skills |
| Agent 格式 | Claude 原生 | `mode: subagent` | Claude 原生 | Skills | 工具映射 | Skills |
| Hook 事件 | `PostToolUse` | N/A | `AfterTool` | N/A | N/A | N/A |
| 配置 | `settings.json` | `opencode.json(c)` | `settings.json` | TOML | Instructions | Config |

---

### 37. Hook 系统

**目的：** 运行时事件 hook，用于上下文监控、状态显示和更新检查。

**需求：**
- REQ-HOOK-01：Statusline 必须显示模型、当前任务、目录和上下文使用
- REQ-HOOK-02：Context monitor 必须在阈值级别注入面向 agent 的警告
- REQ-HOOK-03：更新检查器必须在会话开始时在后台运行
- REQ-HOOK-04：所有 hooks 必须尊重 `CLAUDE_CONFIG_DIR` 环境变量
- REQ-HOOK-05：所有 hooks 必须包含 3 秒 stdin 超时保护
- REQ-HOOK-06：所有 hooks 必须在任何错误时静默失败
- REQ-HOOK-07：上下文使用必须为 autocompact buffer 规范化（16.5% 预留）

**Statusline 显示：**
```
[⬆ /gsd:update │] model │ [current task │] directory [█████░░░░░ 50%]
```

颜色编码：<50% 绿色，<65% 黄色，<80% 橙色，≥80% 红色加 skull emoji

### 38. 开发者画像

**命令：** `/gsd:profile-user [--questionnaire] [--refresh]`

**目的：** 分析 Claude Code 会话历史，跨 8 个维度构建行为画像，生成个性化 Claude 响应的工件。

**维度：**
1. 沟通风格（简洁 vs 详细、正式 vs 随意）
2. 决策模式（快速 vs 深思、风险承受度）
3. 调试方法（系统化 vs 直觉、日志偏好）
4. UX 偏好（设计感、可访问性意识）
5. 技术/供应商选择（框架偏好、生态熟悉度）
6. 挫折触发点（workflow 中什么导致摩擦）
7. 学习风格（文档 vs 示例、深度偏好）
8. 解释深度（高层概述 vs 实现细节）

**生成的工件：**
- `USER-PROFILE.md` —— 带证据引用的完整行为画像
- `/gsd:dev-preferences` 命令 —— 在任何会话中加载偏好
- `CLAUDE.md` 画像部分 —— 由 Claude Code 自动发现

**Flags：**
- `--questionnaire` —— 当会话历史不可用时使用交互式问卷回退
- `--refresh` —— 重新分析会话并重新生成画像

**Pipeline 模块：**
- `profile-pipeline.cjs` —— 会话扫描、消息提取、采样
- `profile-output.cjs` —— 画像渲染、问卷、工件生成
- `gsd-user-profiler` agent —— 从会话数据进行行为分析

**需求：**
- REQ-PROF-01：会话分析必须覆盖至少 8 个行为维度
- REQ-PROF-02：画像必须引用实际会话消息的证据
- REQ-PROF-03：当无会话历史时，问卷必须作为回退方案
- REQ-PROF-04：生成的工件必须可被 Claude Code 发现（CLAUDE.md 集成）

### 39. 执行加固

**目的：** 对执行管道的三个附加质量改进，在跨计划失败级联之前捕获它们。

**组件：**

**1. Pre-Wave 依赖检查**（execute-phase）
在生成 wave N+1 之前，验证先前 wave 工件中的 key-links 存在且正确连接。在跨计划依赖缺口级联到下游失败之前捕获。

**2. 跨计划数据合约 —— 维度 9**（plan-checker）
新的分析维度，检查共享数据管道的计划是否有兼容的转换。当一个计划剥离另一个计划需要原始形式的数据时发出标记。

**3. 导出级抽查**（verify-phase）
在 Level 3 连接验证通过后，抽查单个导出的实际使用情况。捕获在已连接文件中存在但从不被调用的死存储。

**需求：**
- REQ-HARD-01：Pre-Wave 检查在生成下一个 wave 之前必须验证所有先前 wave 工件的 key-links
- REQ-HARD-02：跨计划合约检查必须检测计划之间不兼容的数据转换
- REQ-HARD-03：导出抽查必须识别已连接文件中的死存储

---

### 40. 验证债务跟踪

**命令：** `/gsd:audit-uat`

**目的：** 防止当项目推进过带有未完成测试的 phase 时，UAT/验证项目被无声丢失。在所有先前 phase 中浮现验证债务，确保项目永不被遗忘。

**组件：**

**1. 跨 Phase 健康检查**（progress.md Step 1.6）
每次 `/gsd:progress` 调用扫描当前 milestone 中所有 phase 的未完成项目（pending、skipped、blocked、human_needed）。显示带可操作链接的非阻塞警告部分。

**2. `status: partial`**（verify-work.md、UAT.md）
新的 UAT 状态，区分"会话结束"和"所有测试已解决"。当测试仍 pending、blocked 或无理由 skipped 时，防止 `status: complete`。

**3. `result: blocked` 带 `blocked_by` 标签**（verify-work.md、UAT.md）
新的测试结果类型，用于被外部依赖阻止的测试（服务器、物理设备、发布构建、第三方服务）。与 skipped 测试分开分类。

**4. HUMAN-UAT.md 持久化**（execute-phase.md）
当验证返回 `human_needed` 时，项目作为可跟踪的 HUMAN-UAT.md 文件持久化，含 `status: partial`。输入到跨 phase 健康检查和审计系统。

**5. Phase 完成警告**（phase.cjs、transition.md）
`phase complete` CLI 在其 JSON 输出中返回验证债务警告。Transition workflow 在确认前浮现未完成项目。

**需求：**
- REQ-DEBT-01：系统必须在 `/gsd:progress` 中浮现所有先前 phase 的未完成 UAT/验证项目
- REQ-DEBT-02：系统必须区分未完成测试（partial）和已完成测试（complete）
- REQ-DEBT-03：系统必须用 `blocked_by` 标签分类被阻止的测试
- REQ-DEBT-04：系统必须将 human_needed 验证项目持久化为可跟踪的 UAT 文件
- REQ-DEBT-05：在 phase 完成和转换时，当存在验证债务时，系统必须警告（非阻塞）
- REQ-DEBT-06：`/gsd:audit-uat` 必须扫描所有 phase，按可测试性分类项目，并生成人工测试计划

---

## v1.27 功能

### 41. 快速模式

**命令：** `/gsd:fast [task description]`

**目的：** 内联执行琐碎任务，无需生成 subagent 或 PLAN.md 文件。适用于小到不值得规划开销的任务：拼写修复、配置更改、小重构、遗忘的 commit、简单添加。

**需求：**
- REQ-FAST-01：系统必须在当前上下文中直接执行任务，无需 subagent
- REQ-FAST-02：系统必须为变更产出原子 git commit
- REQ-FAST-03：系统必须在 `.planning/quick/` 中跟踪任务以保持状态一致性
- REQ-FAST-04：系统不得用于需要研究、多步规划或验证的任务

**何时使用 vs `/gsd:quick`：**
- `/gsd:fast` —— 可在 2 分钟内执行的单句任务（拼写、配置更改、小添加）
- `/gsd:quick` —— 需要研究、多步规划或验证的任何任务

---

### 42. 跨 AI 同行审查

**命令：** `/gsd:review --phase N [--gemini] [--claude] [--codex] [--all]`

**目的：** 调用外部 AI CLI（Gemini、Claude、Codex）独立审查 phase 计划。产出含每个审查者反馈的结构化 REVIEWS.md。

**需求：**
- REQ-REVIEW-01：系统必须检测系统上可用的 AI CLI
- REQ-REVIEW-02：系统必须从 phase 计划构建结构化的审查 prompt
- REQ-REVIEW-03：系统必须独立调用每个选定的 CLI
- REQ-REVIEW-04：系统必须收集响应并产出 `REVIEWS.md`
- REQ-REVIEW-05：审查必须可由 `/gsd:plan-phase --reviews` 消费

**产出：** `{phase}-REVIEWS.md` —— 每个审查者的结构化反馈

---

### 43. Backlog 停车场

**命令：** `/gsd:add-backlog <description>`、`/gsd:review-backlog`、`/gsd:plant-seed <idea>`

**目的：** 捕获尚未准备好主动规划的想法。Backlog 项目使用 999.x 编号保持在活跃 phase 序列之外。Seed 是带触发条件的前瞻性想法，在正确的 milestone 时自动浮现。

**需求：**
- REQ-BACKLOG-01：Backlog 项目必须使用 999.x 编号保持在活跃 phase 序列之外
- REQ-BACKLOG-02：Phase 目录必须立即创建，以便 `/gsd:discuss-phase` 和 `/gsd:plan-phase` 可以处理它们
- REQ-BACKLOG-03：`/gsd:review-backlog` 必须支持每个项目的提升、保留和移除操作
- REQ-BACKLOG-04：提升的项目必须重新编号到活跃 milestone 序列中
- REQ-SEED-01：Seeds 必须捕获完整的 WHY（原因）和 WHEN to surface（何时浮现）条件
- REQ-SEED-02：`/gsd:new-milestone` 必须扫描 seeds 并呈现匹配项

**产出：**
| 工件 | 描述 |
|------|------|
| `.planning/phases/999.x-slug/` | Backlog 项目目录 |
| `.planning/seeds/SEED-NNN-slug.md` | 带触发条件的 seed |

---

### 44. 持久化 Context Thread

**命令：** `/gsd:thread [name | description]`

**目的：** 轻量级跨会话知识存储，适用于跨越多个会话但不属于任何特定 phase 的工作。比 `/gsd:pause-work` 更轻量 —— 无 phase 状态、无计划上下文。

**需求：**
- REQ-THREAD-01：系统必须支持创建、列出和恢复模式
- REQ-THREAD-02：Threads 必须以 markdown 文件存储在 `.planning/threads/` 中
- REQ-THREAD-03：Thread 文件必须包含 Goal、Context、References 和 Next Steps 部分
- REQ-THREAD-04：恢复 thread 必须将其完整上下文加载到当前会话
- REQ-THREAD-05：Threads 必须可提升为 phase 或 backlog 项目

**产出：** `.planning/threads/{slug}.md` —— 持久化 context thread

---

### 45. PR 分支过滤

**命令：** `/gsd:pr-branch [target branch]`

**目的：** 通过过滤掉 `.planning/` commit 创建适合 pull request 的干净分支。审查者只看到代码变更，而非 GSD 规划工件。

**需求：**
- REQ-PRBRANCH-01：系统必须识别仅修改 `.planning/` 文件的 commit
- REQ-PRBRANCH-02：系统必须创建过滤掉规划 commit 的新分支
- REQ-PRBRANCH-03：代码变更必须按提交原样保留

---

### 46. 安全加固

**目的：** GSD 规划工件的纵深防御安全。因为 GSD 生成的 markdown 文件会成为 LLM system prompt，流入这些文件的用户控制文本是潜在的间接 prompt injection 载体。

**组件：**

**1. 集中安全模块**（`security.cjs`）
- 路径遍历防护 —— 验证文件路径解析在项目目录内
- Prompt injection 检测 —— 扫描用户提供的文本中的已知 injection 模式
- 安全 JSON 解析 —— 在状态损坏前捕获格式错误的输入
- 字段名验证 —— 防止通过配置字段名注入
- Shell 参数验证 —— 在 shell 插值前清理用户文本

**2. Prompt Injection Guard Hook**（`gsd-prompt-guard.js`）
PreToolUse hook 扫描针对 `.planning/` 的 Write/Edit 操作中的 injection 模式。仅建议 —— 记录检测结果以提高意识，不阻止合法操作。

**3. Workflow Guard Hook**（`gsd-workflow-guard.js`）
PreToolUse hook 检测 Claude 在 GSD workflow 上下文之外尝试文件编辑时。建议使用 `/gsd:quick` 或 `/gsd:fast` 而非直接编辑。可通过 `hooks.workflow_guard` 配置（默认：false）。

**4. CI-ready Injection 扫描器**（`prompt-injection-scan.test.cjs`）
测试套件，扫描所有 agent、workflow 和 command 文件中的嵌入式 injection 载体。

**需求：**
- REQ-SEC-01：所有用户提供的文件路径必须针对项目目录进行验证
- REQ-SEC-02：Prompt injection 模式必须在文本进入规划工件之前被检测
- REQ-SEC-03：安全 hooks 必须仅建议（从不阻止合法操作）
- REQ-SEC-04：用户输入的 JSON 解析必须优雅地捕获格式错误的数据
- REQ-SEC-05：macOS `/var` → `/private/var` 符号链接解析必须在路径验证中处理

---

### 47. 多仓库 Workspace 支持

**目的：** Monorepo 和多仓库设置的自动检测和项目根目录解析。支持 `.planning/` 可能需要跨仓库边界解析的 workspace。

**需求：**
- REQ-MULTIREPO-01：系统必须自动检测多仓库 workspace 配置
- REQ-MULTIREPO-02：系统必须跨仓库边界解析项目根目录
- REQ-MULTIREPO-03：Executor 在多仓库模式下必须记录每个仓库的 commit 哈希

---

### 48. 讨论审计线索

**目的：** 在 `/gsd:discuss-phase` 期间自动生成 `DISCUSSION-LOG.md`，提供决策的完整审计线索。

**需求：**
- REQ-DISCLOG-01：系统必须在 discuss-phase 期间自动生成 DISCUSSION-LOG.md
- REQ-DISCLOG-02：日志必须捕获提出的问题、呈现的选项和做出的决策
- REQ-DISCLOG-03：决策 ID 必须实现从 discuss-phase 到 plan-phase 的可追溯性

---

## v1.28 功能

### 49. Forensics

**命令：** `/gsd:forensics [description]`

**目的：** 对失败或卡住的 GSD workflow 进行事后调查。

**需求：**
- REQ-FORENSICS-01：系统必须分析 git 历史中的异常（卡住循环、长时间间隔、重复 commit）
- REQ-FORENSICS-02：系统必须检查工件完整性（已完成的 phase 有预期的文件）
- REQ-FORENSICS-03：系统必须生成保存到 `.planning/forensics/` 的 markdown 报告
- REQ-FORENSICS-04：系统必须提供创建 GitHub issue 的选项
- REQ-FORENSICS-05：系统不得修改项目文件（只读调查）

**产出：**
| 工件 | 描述 |
|------|------|
| `.planning/forensics/report-{timestamp}.md` | 事后调查报告 |

**流程：**
1. **扫描** —— 分析 git 历史中的异常：卡住循环、commit 间长时间间隔、重复的相同 commit
2. **完整性检查** —— 验证已完成的 phase 有预期的工件文件
3. **报告** —— 生成含发现的 markdown 报告，保存到 `.planning/forensics/`
4. **Issue** —— 提供创建含发现的 GitHub issue 以供团队可见

---

### 50. Milestone 摘要

**命令：** `/gsd:milestone-summary [version]`

**目的：** 从 milestone 工件生成综合项目摘要，用于团队入职。

**需求：**
- REQ-SUMMARY-01：系统必须聚合 phase 计划、摘要和验证结果
- REQ-SUMMARY-02：系统必须适用于当前和已归档的 milestone
- REQ-SUMMARY-03：系统必须产出单一可导航文档

**产出：**
| 工件 | 描述 |
|------|------|
| `MILESTONE-SUMMARY.md` | milestone 工件的综合可导航摘要 |

**流程：**
1. **收集** —— 从目标 milestone 聚合 phase 计划、摘要和验证结果
2. **综合** —— 将工件合并为带交叉引用的单一可导航文档
3. **输出** —— 写入适合团队入职和利益相关者审查的 `MILESTONE-SUMMARY.md`

---

### 51. Workstream 命名空间

**命令：** `/gsd:workstreams`

**目的：** 并行 workstream，用于在不同 milestone 领域并发工作。

**需求：**
- REQ-WS-01：系统必须在独立的 `.planning/workstreams/{name}/` 目录中隔离 workstream 状态
- REQ-WS-02：系统必须验证 workstream 名称（仅字母数字 + 连字符，无路径遍历）
- REQ-WS-03：系统必须支持 list、create、switch、status、progress、complete、resume 子命令

**产出：**
| 工件 | 描述 |
|------|------|
| `.planning/workstreams/{name}/` | 隔离的 workstream 目录结构 |

**流程：**
1. **创建** —— 用隔离的 `.planning/workstreams/{name}/` 目录初始化命名的 workstream
2. **切换** —— 为后续 GSD 命令切换活跃 workstream 上下文
3. **管理** —— 列出、检查状态、跟踪进度、完成或恢复 workstream

---

### 52. Manager 仪表板

**命令：** `/gsd:manager`

**目的：** 交互式命令中心，从一个终端管理多个 phase。

**需求：**
- REQ-MGR-01：系统必须显示所有 phase 的概览和状态
- REQ-MGR-02：系统必须过滤到当前 milestone 范围
- REQ-MGR-03：系统必须显示 phase 依赖关系和冲突

**产出：** 交互式终端输出

**流程：**
1. **扫描** —— 加载当前 milestone 中所有 phase 及其状态
2. **显示** —— 渲染显示 phase 依赖关系、冲突和进度的概览
3. **交互** —— 接受命令以导航、检查或操作单个 phase

---

### 53. Assumptions 讨论模式

**命令：** `/gsd:discuss-phase` 配合 `workflow.discuss_mode: 'assumptions'`

**目的：** 用代码库优先的假设分析替代面试式提问。

**需求：**
- REQ-ASSUME-01：系统必须在提问前分析代码库以生成结构化假设
- REQ-ASSUME-02：系统必须按置信度分类假设（Confident/Likely/Unclear）
- REQ-ASSUME-03：系统必须产出与默认 discuss 模式相同的 CONTEXT.md 格式
- REQ-ASSUME-04：系统必须支持基于置信度的跳过 gate（全部 HIGH = 不提问）

**产出：**
| 工件 | 描述 |
|------|------|
| `{phase}-CONTEXT.md` | 与默认 discuss 模式相同的格式 |

**流程：**
1. **分析** —— 扫描代码库以生成关于实现方法的结构化假设
2. **分类** —— 按置信度分类假设：Confident、Likely、Unclear
3. **Gate** —— 如果所有假设都是 HIGH 置信度，完全跳过提问
4. **确认** —— 将不明确的假设作为有针对性的问题呈现给用户
5. **输出** —— 产出与默认 discuss 模式格式相同的 `{phase}-CONTEXT.md`

---

### 54. UI Phase 自动检测

**属于：** `/gsd:new-project` 和 `/gsd:progress`

**目的：** 自动检测 UI 密集型项目并浮现 `/gsd:ui-phase` 推荐。

**需求：**
- REQ-UI-DETECT-01：系统必须检测项目描述中的 UI 信号（关键词、框架引用）
- REQ-UI-DETECT-02：系统必须在适用时为 ROADMAP.md phase 添加 `ui_hint` 标注
- REQ-UI-DETECT-03：系统必须在 UI 密集型 phase 的后续步骤中建议 `/gsd:ui-phase`
- REQ-UI-DETECT-04：系统不得将 `/gsd:ui-phase` 设为强制

**流程：**
1. **检测** —— 扫描项目描述和技术栈中的 UI 信号（关键词、框架引用）
2. **标注** —— 在 ROADMAP.md 中为适用的 phase 添加 `ui_hint` 标记
3. **浮现** —— 在 UI 密集型 phase 的后续步骤中包含 `/gsd:ui-phase` 推荐

---

### 55. 多运行时安装器选择

**属于：** `npx get-shit-done-cc`

**目的：** 在单个交互式安装会话中选择多个运行时。

**需求：**
- REQ-MULTI-RT-01：交互式提示必须支持多选（如 Claude Code + Gemini）
- REQ-MULTI-RT-02：CLI flags 必须继续用于非交互式安装

**流程：**
1. **检测** —— 识别系统上可用的 AI CLI 运行时
2. **提示** —— 呈现用于运行时选择的多选界面
3. **安装** —— 在单个会话中为所有选定的运行时配置 GSD
