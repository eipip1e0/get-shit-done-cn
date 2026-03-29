# 变更日志

GSD 所有重要变更都将记录在此文件中。

格式遵循 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)。

## [未发布]

## [1.30.0] - 2026-03-26

### 新增
- **GSD SDK** — 无头 TypeScript SDK（`@gsd-build/sdk`），提供 `gsd-sdk init` 和 `gsd-sdk auto` CLI 命令，用于自主项目执行
- **`--sdk` 安装器标志** — 在安装过程中可选安装 GSD SDK（交互式提示或 `--sdk` 标志）

## [1.29.0] - 2026-03-25

### 新增
- **Windsurf 运行时支持** — Windsurf（Codeium）的完整安装和命令转换
- **Agent 技能注入** — 通过 `agent_skills` 配置段将项目特定技能注入子 agent
- 自主 workflow 中的 **UI-phase 和 UI-review 步骤**
- **安全扫描 CI** — Prompt 注入、base64 和密钥扫描 workflow
- **葡萄牙语（pt-BR）文档**
- **韩语（ko-KR）文档**
- **日语（ja-JP）文档**

### 变更
- 仓库引用从 `glittercowboy` 更新为 `gsd-build`
- 韩语翻译从正式的 -십시오 风格优化为自然的 -세요 风格

### 修复
- Frontmatter `must_haves` 解析器支持任意 YAML 缩进宽度
- `findProjectRoot` 在 startDir 已包含 `.planning/` 时返回 startDir
- Agent workflow 包含 `<available_agent_types>` 用于命名 agent 生成
- Begin-phase 在"当前位置"中保留 Status/LastActivity/Progress
- 当 `subagent_type` 回退到 general-purpose 时检测到缺失的 GSD agent 并发出警告
- Codex 重新安装修复了 `[features]` 下被卡住的非布尔键
- 替换了无效的 `\Z` 正则锚点并移除了冗余模式
- Hook 字段校验防止 `settings.json` 被静默拒绝
- Codex 保留顶层配置键并使用绝对 agent 路径（≥0.116）
- Windows shell 健壮性、`project_root` 检测和 hook stdin 安全性
- Brownfield 项目检测扩展至 Android、Kotlin、Gradle 及 15+ 个生态系统
- Verify-work checkpoint 渲染加固
- Worktree agent 获得 `permissionMode: acceptEdits`
- 安全扫描自检测和 Windows 测试兼容性

## [1.28.0] - 2026-03-22

### 新增
- **Workstream 命名空间** — 通过 `/gsd:workstreams` 进行并行 milestone 工作
- **多项目工作区命令** — 从单个根目录管理多个 GSD 项目
- **`/gsd:forensics` 命令** — 事后 workflow 调查
- **`/gsd:milestone-summary` 命令** — 已完成 milestone 的构建后入门引导
- **`workflow.skip_discuss` 设置** — 在自主模式中跳过 discuss-phase
- **`workflow.discuss_mode` 假设配置** — 控制 discuss-phase 行为
- **UI-phase 推荐** — 自动为 UI 密集的 phase 提供推荐
- **CLAUDE.md 合规性** — 作为 plan-checker 维度 10 添加
- 验证中新增**数据流追踪、环境审计和行为抽查**
- 交互式安装器中的**多运行时选择**
- plan-phase workflow 的**文本模式支持**
- gsd-debugger 中的**"Follow the Indirection"调试技术**
- `gsd:plan-phase` 的 **`--reviews` 标志**
- **临时文件回收器** — 防止 /tmp 无限制累积

### 变更
- 测试矩阵从 9 个容器优化至 4 个
- Copilot 技能/agent 数量从源目录动态计算
- execute-phase 中支持 wave 特定的执行

### 修复
- Worktree 测试中的 Windows 8.3 短路径失败
- 代码编写 agent 强制执行 worktree 隔离
- 链接的 worktree 在解析到主仓库前遵循 `.planning/`
- 通过 workstream 名称清理防止路径穿越
- 策略分支在首次提交前创建（而非在 execute-phase）
- 非 Claude 运行时上的 `ProviderModelNotFoundError`
- 已安装 shell 命令路径中使用 `$HOME` 替代 `~`
- Monorepo worktree 中保留子目录 CWD
- 过时的 hook 检测检查了错误的目录路径
- 当 body 中缺少 Status 字段时保留 STATE.md frontmatter 状态
- 使用 `fs.writeSync` 修复管道截断
- 在 new-milestone 中写入 PROJECT.md 前进行验证门检查
- 移除了未记录的硬依赖 `jq`
- Discuss-phase 不再忽略 workflow 指令
- Gemini CLI 使用 `BeforeTool` hook 事件替代 `PreToolUse`

## [1.27.0] - 2026-03-20

### 新增
- **Advisor 模式** — 基于研究的讨论，使用并行 agent 在用户决策前评估灰色地带
- **多仓库工作区支持** — Monorepo 和多仓库设置的自动检测和项目根目录解析
- **Cursor CLI 运行时支持** — Cursor 的完整安装和命令转换
- **`/gsd:fast` 命令** — 完全跳过规划的琐碎内联任务
- **`/gsd:review` 命令** — 当前 phase 或分支的跨 AI 同行评审
- **`/gsd:plant-seed` 命令** — 想法和持久上下文线程的 backlog 停车场
- **`/gsd:pr-branch` 命令** — 过滤 `.planning/` 提交的干净 PR 分支
- **`/gsd:audit-uat` 命令** — 跨 phase 的验证债务跟踪
- discuss-phase 的 **`--analyze` 标志** — 讨论期间的权衡分析
- **`research_before_questions` 配置选项** — 在讨论问题前而非之后运行研究
- **基于 ticket 的 phase 标识符** — 支持使用 ticket ID 的团队 workflow
- **Worktree 感知的 `.planning/` 解析** — 安全并行访问的文件锁定
- **讨论审计追踪** — discuss-phase 期间自动生成 `DISCUSSION-LOG.md`
- **上下文窗口大小感知** — 针对 1M+ 上下文模型的优化行为
- **Exa 和 Firecrawl MCP 支持** — 研究 agent 的额外研究工具
- **运行时状态清单** — 重命名/重构 phase 的 Researcher 能力
- **Quick-task 分支支持** — quick-mode 任务的隔离分支
- **决策 ID** — 通过决策标识符实现 discuss 到 plan 的可追溯性
- **桩检测** — Verifier 和 executor 检测不完整的实现
- **安全加固** — 集中的 `security.cjs` 模块，包含路径穿越预防、prompt 注入检测/清理、安全 JSON 解析、字段名校验和 shell 参数校验。PreToolUse `gsd-prompt-guard` hook 扫描写入 `.planning/` 的内容以检测注入模式

### 变更
- CI 矩阵更新为 Node 20、22、24 —— 移除已 EOL 的 Node 18
- GitHub Actions 升级以兼容 Node 24
- 跨 4 个模块整合 `planningPaths()` 辅助工具 —— 消除了 34 个内联路径构建
- 去重代码、注释空 catch、整合 STATE.md 字段辅助工具
- 在 new-project 初始化时物化完整配置
- 生成的 CLAUDE.md 中嵌入 workflow 执行指导

### 修复
- `readTextArgOrFile` 中的路径穿越 —— 参数校验路径在项目目录内解析
- 非布尔 `[features]` 键导致 Codex config.toml 损坏
- 过时的 hook 检查仅过滤 gsd 前缀的文件
- 非 Claude 运行时的通用 agent 名称替换
- 并行 executor 提交的 `--no-verify` 支持
- plan-phase、execute-phase 和 verify-work 的 ROADMAP 回退
- Copilot 顺序回退和抽查完成检测
- Claude Code 远程会话兼容的 `text_mode` 配置
- Cursor：保留斜杠前缀的命令和未加引号的技能名称
- Semver 3+ 段解析和 CRLF frontmatter 损坏恢复
- STATE.md 解析修复（复合 Plan 字段、进度表、生命周期提取）
- 测试的 Windows HOME 沙箱
- 本地补丁检测的 Hook 清单跟踪
- 跨平台代码检测和 STATE.md 文件锁定
- 在 `loadConfig` 中从 gitignore 自动检测 `commit_docs`
- 上下文监控 hook 匹配器和超时
- 启用 hook 时保留 Codex EOL
- 路径校验中的 macOS `/var` 符号链接解析

## [1.26.0] - 2026-03-18

### 新增
- **开发者画像流水线** — `/gsd:profile-user` 分析 Claude Code 会话历史，构建跨 8 个维度的行为画像（沟通、决策、调试、UX、供应商选择、挫折、学习风格、解释深度）。生成 `USER-PROFILE.md`、`/gsd:dev-preferences` 和 `CLAUDE.md` 画像段。包含 `--questionnaire` 回退和 `--refresh` 重新分析（#1084）
- **`/gsd:ship` 命令** — 从已验证的 phase 工作创建 PR。从规划产物自动生成丰富的 PR 正文，推送分支，通过 `gh` 创建 PR，并更新 STATE.md（#829）
- **`/gsd:next` 命令** — 自动推进到下一个逻辑步骤（#927）
- **跨 phase 回归门** — Execute-phase 在执行后运行之前 phase 的测试套件，在回归累积前捕获它们（#945）
- **需求覆盖门** — Plan-phase 在继续前验证所有 phase 需求至少被一个计划覆盖（#984）
- **结构化会话交接产物** — `/gsd:pause-work` 写入 `.planning/HANDOFF.json` 用于机器可读的跨会话连续性（#940）
- **WAITING.json 信号文件** — 需要用户输入的决策点的机器可读信号（#1034）
- **交互式 executor 模式** — 结对编程风格的执行，逐步让用户参与（#963）
- **MCP 工具感知** — GSD 子 agent 可以发现和使用 MCP 服务器工具（#973）
- **Codex hook 支持** — Codex 运行时的 SessionStart hook 支持（#1020）
- **模型别名到完整 ID 解析** — 模型别名字符串的 Task API 兼容性（#991）
- **执行加固** — Wave 前依赖检查、跨计划数据合约和导出级抽查（#1082）
- **Markdown 规范化** — 生成的 markdown 符合 markdownlint 标准（#1112）
- **`/gsd:audit-uat` 命令** — 所有未完成 UAT 和验证项的跨 phase 审计。扫描每个 phase 的 pending、skipped、blocked 和 human_needed 项。交叉引用代码库以检测过时文档。生成按可测试性分组的优先级化人工测试计划
- **验证债务跟踪** — 五项结构性改进，防止项目推进时静默丢失 UAT/验证项：
  - `/gsd:progress` 中的跨 phase 健康检查（步骤 1.6）展示所有之前 phase 的未完成项
  - UAT 文件中的 `status: partial` 区分未完成测试和已完成会话
  - `result: blocked` 带 `blocked_by` 标签，用于被外部依赖阻塞的测试（服务器、设备、构建、第三方）
  - `human_needed` 验证项现在持久化为 HUMAN-UAT.md 文件（跨会话可跟踪）
  - Phase 完成和转换警告非阻塞地展示验证债务
- **discuss-phase 的 Advisor 模式** — 在 `/gsd:discuss-phase` 期间生成并行研究 agent，在用户决策前评估灰色地带。返回根据用户供应商理念校准的结构化比较表。仅在 `USER-PROFILE.md` 存在时激活（#1211）

### 变更
- 测试套件整合：运行时转换器去重，辅助工具标准化（#1169）
- 为 model-profiles、templates、profile-pipeline、profile-output 添加测试覆盖（#1170）
- 记录了非 Anthropic 提供商的 `inherit` 配置文件（#1036）

### 修复
- Agent 建议不存在的 `/gsd:transition` —— 替换为真实命令（#1081, #1100）
- PROJECT.md 漂移和 phase 完成计数器准确性（#956）
- Copilot executor 卡住问题 —— 添加了运行时兼容性回退（#1128）
- 显式 agent 类型列表防止 `/clear` 后回退（#949）
- 嵌套 Skill 调用破坏 AskUserQuestion（#1009）
- 负启发式 `stripShippedMilestones` 替换为正向 milestone 查找（#1145）
- Hook 版本跟踪、过时 hook 检测、stdin 超时、session-report 命令（#1153, #1157, #1161, #1162）
- Hook 构建脚本语法校验（#1165）
- 验证示例使用 `fetch()` 替代 `curl` 以兼容 Windows（#899）
- 无 Task 工具的运行时上 `map-codebase` 的顺序回退（#1174）
- RUNTIME_DIRS 数组的 Zsh 词分割修复（#1173）
- CRLF frontmatter 解析、重复 cwd 崩溃、STATE.md phase 转换（#1105）
- Requirements `mark-complete` 改为幂等操作（#948）
- Profile 模板路径、字段名称和证据键修正（#1095）
- 移除重复变量声明（#1101）

## [1.25.0] - 2026-03-16

### 新增
- **Antigravity 运行时支持** — Antigravity AI agent 运行时的完整安装支持（`--antigravity`），与 Claude Code、OpenCode、Gemini、Codex 和 Copilot 并列
- **`/gsd:do` 命令** — 自由文本路由器，将自然语言分派到正确的 GSD 命令
- **`/gsd:note` 命令** — 零摩擦想法捕获，支持追加、列出和提升为 todo 子命令
- **上下文窗口警告开关** — 禁用上下文监控器警告的配置选项（`hooks.context_monitor: false`）
- **完整文档** — 新的 `docs/` 目录，包含功能、架构、agent、命令、CLI 和配置指南

### 变更
- `/gsd:discuss-phase` 在询问继续或前进时显示剩余讨论区域
- `/gsd:plan-phase` 询问用户是否进行研究而非静默决定
- 改进了 GitHub issue 和 PR 模板，采用行业最佳实践
- 设置中澄清 balanced 配置文件使用 Sonnet 进行研究

### 修复
- Executor 在任务提交后检查未跟踪文件
- Researcher 在推荐前验证 npm 注册表中的包版本
- 健康检查添加 CWD 保护并剥离已归档的 milestone
- `core.cjs` 直接返回 `opus` 而非映射到 `inherit`
- Stats 命令修正 git 和 roadmap 报告
- Init 优先使用当前 milestone 的 phase-op 目标
- **Antigravity 技能** — `processAttribution` 缺失于 `copyCommandsAsAntigravitySkills`，导致 SKILL.md 文件写入时缺少提交归属元数据
- Copilot 安装测试根据 UI agent 数量变化更新

## [1.24.0] - 2026-03-15

### 新增
- **`/gsd:quick --research` 标志** — 在规划前生成专注的研究 agent，可与 `--discuss` 和 `--full` 组合使用（#317）
- OpenCode 的 **`inherit` 模型配置文件** — agent 通过 `/model` 继承用户选择的运行时模型
- **持久化调试知识库** — 已解决的调试会话追加到 `.planning/debug/knowledge-base.md`，消除重复问题的冷启动调查
- **编程式 `/gsd:set-profile`** — 作为脚本而非 LLM 驱动的 workflow 运行，在秒级完成而非 30-40 秒

### 修复
- ROADMAP.md 搜索限定在当前 milestone —— 多 milestone 项目不再匹配已归档 milestone 中的 phase（#395）
- OpenCode agent frontmatter 转换 —— agent 获得正确的 `name:`、`model: inherit`、`mode: subagent`
- 安装期间尊重 `opencode.jsonc` 配置文件（之前仅检测 `.json`）（#1053）
- Windows 安装器扫描受保护目录时的 EPERM/EACCES 崩溃（#964）
- 所有安装类型中 `gsd-tools.cjs` 使用绝对路径（#820）
- UI agent 文件中无效的 `skills:` frontmatter 已移除

## [1.23.0] - 2026-03-15

### 新增
- `/gsd:ui-phase` + `/gsd:ui-review` — 前端 phase 的 UI 设计合约生成和追溯性 6 柱视觉审计（关闭 #986）
- `/gsd:stats` — 项目统计仪表板：phase、计划、需求、git 指标和时间线
- **Copilot CLI** 运行时支持 —— 使用 `--copilot` 安装，将 Claude Code 工具映射到 GitHub Copilot 工具
- Codex 运行时的 **`gsd-autonomous` 技能** —— 启用自主 GSD 执行
- **Node 修复操作符** —— 任务验证失败时的自主恢复：升级前执行 RETRY、DECOMPOSE 或 PRUNE。可通过 `workflow.node_repair_budget` 配置（默认：2 次尝试）。使用 `workflow.node_repair: false` 禁用
- 计划中强制的 `read_first` 和 `acceptance_criteria` 段，防止浅层执行
- CONTEXT.md 中强制的 `canonical_refs` 段，确保决策可追溯
- Quick 模式使用 `YYMMDD-xxx` 时间戳 ID 替代自动递增数字

### 变更
- `/gsd:discuss-phase` 支持显式 `--batch` 模式进行分组问题收集

### 修复
- `/gsd:new-milestone` 在 milestone 转换期间不再重置 `workflow.research` 配置
- `/gsd:update` 感知运行时并定位正确的运行时目录
- Phase-complete 正确更新 REQUIREMENTS.md 可追溯性（关闭 #848）
- 无 `--auto` 标志时不再触发自动推进（关闭 #1026, #932）
- `--auto` 标志正确跳过交互式讨论问题（关闭 #1025）
- init.cjs 中十进制 phase 数字正确填充（关闭 #915）
- discuss-phase 添加空答案校验保护（关闭 #912）
- 模板中的波浪号路径防止 `.planning/` 文件中 PII 泄露（关闭 #987）
- workflow 中无效的 `commit-docs` 命令替换为 `commit`（关闭 #968）
- 横幅输出中显示卸载模式指示器（关闭 #1024）
- 检测到 WSL + Windows Node.js 不匹配并警告用户（关闭 #1021）
- 移除已弃用的 Codex 配置键以修复 UI 不稳定
- 剥离不支持的 Gemini agent `skills` frontmatter 以确保兼容性
- Roadmap `complete` 复选框覆盖 `disk_status` 进行 phase 检测
- 研究禁用时 Plan-phase Nyquist 验证正常工作（关闭 #1002）
- 安装器生成有效的 Codex agent TOML
- grep 命令中的转义字符已修正

## [1.22.4] - 2026-03-03

### 新增
- `/gsd:quick` 的 `--discuss` 标志 —— 轻量级规划前讨论，在快速任务前收集上下文

### 修复
- Windows：大型 init 有效载荷（>50KB）的 `@file:` 协议解析 —— 所有 32 个 workflow/agent 文件现在解析临时文件路径，而非让 agent 虚构 `/tmp` 路径（#841）
- gsd-nyquist-auditor agent 缺失的 `skills` frontmatter

## [1.22.3] - 2026-03-03

### 新增
- Verify-work 为修改服务器、数据库、种子或启动文件的 phase 自动注入冷启动冒烟测试 —— 捕获热状态盲区

### 变更
- `depth` 设置重命名为 `granularity`，值为 `coarse`/`standard`/`fine`，以准确反映其控制的内容（phase 数量，而非调查深度）。向后兼容的迁移自动重命名现有配置。

### 修复
- 安装器现在替换 `$HOME/.claude/` 路径（而非仅 `~/.claude/`）用于非 Claude 运行时 —— 修复本地安装和 Gemini/OpenCode/Codex 安装中的命令损坏（#905, #909）

## [1.22.2] - 2026-03-03

### 修复
- Codex 安装器在重新安装时不再创建重复的 `[features]` 和 `[agents]` 段（#902, #882）
- 上下文监控 hook 为咨询性而非阻塞非 GSD workflow
- Hook 遵循 `CLAUDE_CONFIG_DIR` 用于自定义配置目录
- Hook 包含 stdin 超时保护以防止管道错误挂起
- 状态栏上下文缩放与自动压缩缓冲区阈值匹配
- 缺口关闭计划计算 wave 编号而非硬编码 wave 1
- `auto_advance` 配置标志不再跨会话持久化
- Phase-complete 扫描 ROADMAP.md 作为下一 phase 检测的回退
- `getMilestoneInfo()` 优先使用进行中的 milestone 标记而非始终返回第一个
- 状态解析支持粗体和纯文本字段格式
- Phase 计数限定在当前 milestone
- Phase 目录不存在时从 ROADMAP 推导总 phase 数
- OpenCode 检测运行时配置目录而非硬编码 `.claude`
- Gemini hook 使用 `AfterTool` 事件替代 `PostToolUse`
- CLI 路由器中保留多词提交消息
- milestone/state 辅助工具中的正则模式正确转义
- `isGitIgnored` 使用 `--no-index` 进行已跟踪文件检测
- AskUserQuestion 自由文本答案循环在有效输入时正确中断
- 所有 workflow 中的 agent 生成类型标准化

### 变更
- 反 heredoc 指令扩展到所有写文件的 agent
- Agent 定义包含 skills frontmatter 和 hooks 示例

### 杂项
- 移除遗留的 `new-project.md.bak` 文件
- 将 `extractField` 和 phase 过滤辅助工具去重到共享模块
- 添加 47 个 agent frontmatter 和生成一致性测试

## [1.22.1] - 2026-03-02

### 新增
- Discuss phase 现在在识别灰色区域前加载先前上下文（PROJECT.md、REQUIREMENTS.md、STATE.md 和所有先前的 CONTEXT.md 文件） —— 防止重复询问已在之前 phase 回答过的问题

### 修复
- Workflow 中的 shell 片段使用 `printf` 替代 `echo`，防止特殊字符导致 jq 解析错误

## [1.22.0] - 2026-02-27

### 新增
- Codex 多 agent 支持：`request_user_input` 映射、多 agent 配置和 Codex 运行时的 agent 角色生成
- Agent 中的分析瘫痪保护，防止规划期间过度商议
- Agent workflow 中的详尽交叉检查和任务级 TDD 模式
- 代码感知的 discuss phase，包含代码库侦察 —— `/gsd:discuss-phase` 现在在提问前分析相关源文件

### 修复
- 更新检查器清除两个缓存路径以防止过时的版本通知
- 状态栏迁移正则不再覆盖第三方状态栏
- 子 agent 路径使用 `$HOME` 替代 `~` 以防止 `MODULE_NOT_FOUND` 错误
- 技能发现同时支持 `.claude/skills/` 和 `.agents/skills/` 路径
- `resolve-model` 变量名与模板占位符对齐
- `stateExtractField` 中的正则元字符正确转义
- `model_overrides` 和 `nyquist_validation` 从配置正确加载
- `phase-plan-index` 不再对 `files_modified`、`objective` 和 `task_count` 返回 null/空值

## [1.21.1] - 2026-02-27

### 新增
- 完整测试套件：13 个测试文件中的 428 个测试，覆盖 core、commands、config、dispatcher、frontmatter、init、milestone、phase、roadmap、state 和 verify 模块
- GitHub Actions CI 流水线：9 矩阵（3 OS × 3 Node 版本），c8 覆盖率强制阈值 70% 行覆盖率
- 跨平台测试运行器（`scripts/run-tests.cjs`）用于 Windows 兼容性

### 修复
- `getMilestoneInfo()` 在已发货 milestone 折叠到 `<details>` 块时返回错误版本
- Milestone 完成统计和归档现在仅限定在当前 milestone phase（之前计算磁盘上所有 phase 包括先前 milestone）
- MILESTONES.md 条目现在按时间倒序插入（最新的在前）
- 跨平台路径分隔符：所有面向用户的文件路径在 Windows 上使用正斜杠
- Windows 上 CLI 参数中的 JSON 引用和美元符号处理
- 从配置加载 `model_overrides` 并在 CLI 中使用 `resolveModelInternal`

## [1.21.0] - 2026-02-25

### 新增
- YAML frontmatter 同步到 STATE.md 用于机器可读的状态跟踪
- 用于 phase 后测试生成的 `/gsd:add-tests` 命令
- 技能优先安装的 Codex 运行时支持
- gsd-verifier 输出中的标准 `project_context` 块
- Codex 变更日志和使用文档

### 变更
- 改进入门 UX：安装器现在建议 `/gsd:new-project` 而非 `/gsd:help`
- Discord 邀请链接更新为易记 URL（discord.gg/gsd）
- 压缩 Nyquist 验证层以符合 GSD meta-prompt 约定
- 需求传播现在包含从 ROADMAP 到 workflow agent 的 `phase_req_ids`
- 调试会话在解决前需要人工验证

### 修复
- 多级十进制 phase 处理（例如 72.1.1），含正确的正则转义
- `/gsd:update` 始终安装最新的包版本
- STATE.md 决策损坏和美元符号处理
- 需求完成状态的 STATE.md frontmatter 映射
- 进度条百分比钳制以防止 RangeError 崩溃
- state-snapshot 命令中的 `--cwd` 覆盖支持

## [1.20.6] - 2025-02-23

### 新增
- 上下文窗口监控 hook，当 agent 上下文使用超过阈值时发出 WARNING/CRITICAL 警报
- plan-phase 流水线中的 Nyquist 验证层，在执行前捕获质量问题
- discuss-phase 中的选项高亮和灰色地带循环，以更清晰地捕获偏好

### 变更
- 将安装器工具重构为 11 个领域模块以提高可维护性

### 修复
- 当技能在 Task 子 agent 内解析失败时自动推进链不再中断
- Gemini CLI workflow 和模板不再错误地转换为 TOML 格式
- 通用 phase 数字解析一致处理所有格式（十进制 phase、纯数字）

## [1.20.5] - 2026-02-19

### 修复
- `/gsd:health --repair` 现在在重新生成 STATE.md 前创建带时间戳的备份（#657）

### 变更
- 子 agent 现在在生成时发现并加载项目 CLAUDE.md 和技能以获取更好的项目上下文（#671, #672）
- 改进了生成 agent 中上下文加载的可靠性

## [1.20.4] - 2026-02-17

### 修复
- Executor agent 现在在每个计划完成后更新 ROADMAP.md 和 REQUIREMENTS.md —— 之前两个文档在整个 milestone 执行过程中保持未勾选状态
- 新的 `requirements mark-complete` CLI 命令支持逐计划的需求跟踪，而非等待 phase 完成
- Executor 最终提交包含 ROADMAP.md 和 REQUIREMENTS.md

## [1.20.3] - 2026-02-16

### 修复
- Milestone 审计现在交叉引用三个独立来源（VERIFICATION.md + SUMMARY frontmatter + REQUIREMENTS.md 可追溯性），而非单一来源的 phase 状态检查
- 孤立的需求（在可追溯性表中但不在任何 phase VERIFICATION 中）被检测并强制设为 `unsatisfied`
- 集成检查器接收 milestone 需求 ID 并将发现映射到受影响的需求
- `complete-milestone` 在归档前基于需求完成情况进行门控 —— 展示未勾选的需求并提供继续/审计/中止选项
- `plan-milestone-gaps` 更新 REQUIREMENTS.md 可追溯性表（phase 分配、复选框重置、覆盖计数）并将其包含在提交中
- Gemini CLI：转义 agent 正文中的 `${VAR}` shell 变量以防止模板验证失败

## [1.20.2] - 2026-02-16

### 修复
- 需求跟踪链现在在所有 agent 中剥离括号语法（`[REQ-01, REQ-02]` → `REQ-01, REQ-02`）
- Verifier 交叉引用 PLAN frontmatter 中的需求 ID，而非仅通过 phase 编号 grep REQUIREMENTS.md
- 孤立的需求（在 REQUIREMENTS.md 中映射到 phase 但未被任何计划认领）被检测并标记

### 变更
- 所有 planner、模板和 workflow 中的 `requirements` 引用强制使用 MUST/REQUIRED/CRITICAL 语言 —— 不再是被动建议
- Plan checker 现在在任何 roadmap 需求不在所有计划中时**失败**（阻塞，而非警告）
- Researcher 接收 phase 特定的需求 ID 并必须输出 `<phase_requirements>` 映射表
- Phase 需求 ID 从 ROADMAP 提取并贯穿整条链路：researcher → planner → checker → executor → verifier
- 验证报告需求表扩展了 Source Plan、Description 和 Evidence 列

## [1.20.1] - 2026-02-16

### 修复
- 自动模式（`--auto`）现在通过将 `workflow.auto_advance` 持久化到磁盘上的 config.json 来在上下文压缩后存活
- Checkpoint 不再阻塞自动模式：human-verify 自动批准，decision 自动选择第一个选项（human-action 仍在授权门处停止）
- Plan-phase 现在在生成 execute-phase 时传递 `--auto` 标志
- Milestone 完成时清除自动推进以防止失控链

## [1.20.0] - 2026-02-15

### 新增
- `/gsd:health` 命令 —— 验证 `.planning/` 目录完整性，`--repair` 标志用于自动修复 config.json 和 STATE.md
- `/gsd:quick` 的 `--full` 标志 —— 在快速任务上启用计划检查（最多 2 次迭代）和执行后验证
- 从 `/gsd:new-project` 贯穿完整 phase 链的 `--auto` 标志（discuss → plan → execute）
- 当 `workflow.auto_advance` 启用时，自动推进链跨完整 milestone 执行 phase

### 修复
- 无用户上下文创建的计划 —— `/gsd:plan-phase` 在不存在 CONTEXT.md 时警告，`/gsd:discuss-phase` 在计划已存在时警告（#253）
- OpenCode 安装器将 `general-purpose` 子 agent 类型转换为 OpenCode 的 `general`
- `/gsd:complete-milestone` 合并分支时尊重 `commit_docs` 设置
- Phase 目录通过 `.gitkeep` 文件在 git 中跟踪

## [1.19.2] - 2026-02-15

### 新增
- 通过 `~/.gsd/defaults.json` 的用户级默认设置 —— 跨所有项目设置 GSD 默认值
- 逐 agent 模型覆盖 —— 自定义每个 agent 使用的 Claude 模型

### 变更
- 已完成的 milestone phase 目录现在归档以实现更干净的项目结构
- README 中添加 wave 执行图以更清晰地可视化并行化

### 修复
- OpenCode 本地安装现在将配置写入 `./.opencode/` 而非覆盖全局 `~/.config/opencode/`
- 大型 JSON 有效载荷写入临时文件以防止工具调用中的截断
- Phase 标题匹配现在支持 `####` 深度
- Insert 命令中的 phase 填充规范化
- 通过将 gsd-tools.js 重命名为 .cjs 防止 ESM 冲突
- hook 模板中的配置目录路径在本地安装时加引号
- 使用 Write 工具创建文件以防止设置文件损坏
- Plan-phase 自动补全通过从描述中移除"执行"来修复
- Executor 现在有范围边界和尝试限制以防止失控循环

## [1.19.1] - 2026-02-15

### 新增
- 自动推进流水线：`discuss-phase` 和 `plan-phase` 上的 `--auto` 标志链接 discuss → plan → execute 不间断执行。也可作为 `workflow.auto_advance` 配置设置使用

### 修复
- Phase 转换路由现在在不存在 CONTEXT.md 时路由到 `discuss-phase`（而非 `plan-phase` —— 在所有 workflow 中一致（#530）
- ROADMAP 进度表计划计数现在从磁盘计算而非 LLM 编辑 —— 确定性的"X/Y 完成"值（#537）
- Verifier 直接使用 ROADMAP 成功标准，而非从 Goal 字段推导验证真相（#538）
- Phase 完成时更新 REQUIREMENTS.md 可追溯性
- Discuss-phase 完成后更新 STATE.md（#556）
- AskUserQuestion 标题强制最大 12 字符以防止 UI 截断（#559）
- Agent 模型解析返回 `inherit` 而非硬编码的 `opus`（#558）

## [1.19.0] - 2026-02-15

### 新增
- 研究人员的 Brave Search 集成（需要 BRAVE_API_KEY 环境变量）
- Bug 报告和功能请求的 GitHub issue 模板
- 负责任披露的安全策略
- 新 issue 的自动标签 workflow

### 修复
- 缺口关闭 phase 执行后 UAT 缺口和调试会话自动解决（#580）
- Phase 目录缺失时回退到 ROADMAP.md（#521）
- OpenCode/Gemini 运行时的模板 hook 路径（#585）
- 接受 `##` 和 `###` phase 标头，检测格式错误的 ROADMAP（#598, #599）
- 使用 `{phase_num}` 替代模糊的 `{phase}` 用于文件名（#601）
- 添加 package.json 以防止 ESM 继承问题（#602）

## [1.18.0] - 2026-02-08

### 新增
- `/gsd:new-project` 的 `--auto` 标志 —— 在配置问题后自动运行 research → requirements → roadmap。期望通过 @ 引用提供想法文档（例如 `/gsd:new-project --auto @prd.md`）

### 修复
- Windows：SessionStart hook 现在正确生成分离进程
- Windows：用字面换行替换 HEREDOC 以兼容 git commit
- `/gsd:new-milestone` 的研究决策现在持久化到 config.json

## [1.17.0] - 2026-02-08

### 新增
- **gsd-tools 验证套件**：`verify plan-structure`、`verify phase-completeness`、`verify references`、`verify commits`、`verify artifacts`、`verify key-links` —— 确定性结构检查
- **gsd-tools frontmatter CRUD**：`frontmatter get/set/merge/validate` —— 安全的 YAML frontmatter 操作，带模式校验
- **gsd-tools 模板填充**：`template fill summary/plan/verification` —— 预填充的文档骨架
- **gsd-tools 状态推进**：`state advance-plan`、`state update-progress`、`state record-metric`、`state add-decision`、`state add-blocker`、`state resolve-blocker`、`state record-session` —— 自动化 STATE.md 更新
- **本地补丁保留**：安装器现在检测本地修改的 GSD 文件，将它们备份到 `gsd-local-patches/`，并创建清单用于恢复
- `/gsd:reapply-patches` 命令用于在 GSD 更新后合并本地修改

### 变更
- Agent（executor、planner、plan-checker、verifier）现在使用 gsd-tools 进行状态更新和验证，而非手动 markdown 解析
- `/gsd:update` workflow 现在通知已备份的本地补丁并建议 `/gsd:reapply-patches`

### 修复
- 添加了 Claude Code `classifyHandoffIfNeeded` bug 的解决方法，该 bug 导致虚假的 agent 失败 —— execute-phase 和 quick workflow 现在在报告失败前抽查实际输出

## [1.16.0] - 2026-02-08

### 新增
- 10 个新的 gsd-tools CLI 命令，替代机械操作的手动 AI 编排：
  - `phase add <desc>` —— 追加 phase 到 roadmap + 创建目录
  - `phase insert <after> <desc>` —— 插入十进制 phase
  - `phase remove <N> [--force]` —— 删除 phase 并完整重新编号
  - `phase complete <N>` —— 标记完成，更新状态 + roadmap，检测 milestone 结束
  - `roadmap analyze` —— 统一的 roadmap 解析器，含磁盘状态
  - `milestone complete <ver> [--name]` —— 归档 roadmap/requirements/audit
  - `validate consistency` —— 检查 phase 编号和磁盘/roadmap 同步
  - `progress [json|table|bar]` —— 以各种格式渲染进度
  - `todo complete <file>` —— 将 todo 从待办移到已完成
  - `scaffold [context|uat|verification|phase-dir]` —— 模板生成

### 变更
- Workflow 现在将确定性操作委托给 gsd-tools CLI，减少 token 使用和错误：
  - `remove-phase.md`：13 个手动步骤 → 1 次 CLI 调用 + 确认 + 提交
  - `add-phase.md`：6 个手动步骤 → 1 次 CLI 调用 + 状态更新
  - `insert-phase.md`：7 个手动步骤 → 1 次 CLI 调用 + 状态更新
  - `complete-milestone.md`：归档委托给 `milestone complete`
  - `progress.md`：roadmap 解析委托给 `roadmap analyze`

### 修复
- Execute-phase 现在正确生成 `gsd-executor` 子 agent 而非通用任务 agent
- `commit_docs=false` 设置现在在所有 `.planning/` 提交路径中被尊重（execute-plan、debugger、参考文档都通过 gsd-tools CLI 路由）
- Execute-phase 编排器不再通过嵌入文件内容膨胀上下文 —— 而是传递路径，让子 agent 在其新鲜上下文中读取
- Windows：规范化 gsd-tools 调用中的反斜杠路径（由 @rmindel 贡献）

## [1.15.0] - 2026-02-08

### 变更
- 优化 workflow 上下文加载以消除冗余文件读取，每次 workflow 执行减少约 5,000-10,000 个 token

## [1.14.0] - 2026-02-08

### 新增
- gsd-tools 中的上下文优化解析命令（`phase-plan-index`、`state-snapshot`、`summary-extract`） —— 通过返回结构化 JSON 而非原始文件内容减少 agent 上下文使用

### 修复
- 安装器在 JSONC 解析错误时不再删除 opencode.json —— 现在正确处理注释、尾随逗号和 BOM（#474）

## [1.13.0] - 2026-02-08

### 新增
- `gsd-tools history-digest` —— 将 phase 摘要编译为结构化 JSON 以加快上下文加载
- `gsd-tools phases list` —— 列出 phase 目录并支持过滤（替代脆弱的 `ls | sort -V` 模式）
- `gsd-tools roadmap get-phase` —— 从 ROADMAP.md 提取 phase 段
- `gsd-tools phase next-decimal` —— 计算插入操作的下一个十进制 phase 编号
- `gsd-tools state get/patch` —— 原子 STATE.md 字段操作
- `gsd-tools template select` —— 根据计划复杂度选择摘要模板
- 摘要模板变体：精简版（约 30 行）、标准版（约 60 行）、复杂版（约 100 行）
- 覆盖新命令的 22 个测试的测试基础设施

### 变更
- Planner 使用两步上下文组装：摘要用于选择，完整 SUMMARY 用于理解
- Agent 从 bash 模式迁移到结构化的 gsd-tools 命令
- 嵌套 YAML frontmatter 解析现在正确处理 `dependency-graph.provides`、`tech-stack.added`

## [1.12.1] - 2026-02-08

### 变更
- 将 workflow 初始化整合为复合 `init` 命令，减少 token 使用并提高启动性能
- 更新 24 个 workflow 和 agent 文件使用单次调用上下文收集，而非多次原子调用

## [1.12.0] - 2026-02-07

### 变更
- **架构：瘦编排器模式** —— 命令现在委托给 workflow，减少约 75% 的命令文件大小并提高可维护性
- **集中化工具** —— 新的 `gsd-tools.cjs`（11 个函数）替代 50+ 文件中的重复 bash 模式
- **Token 减少** —— 从受影响的命令/workflow/agent 文件中移除约 22k 字符
- **精简的 agent prompt** —— 用更少的词实现相同的行为（executor、planner、verifier、researcher agent）

### 新增
- `gsd-tools.cjs` CLI 工具，包含以下函数：state load/update、resolve-model、find-phase、commit、verify-summary、generate-slug、current-timestamp、list-todos、verify-path-exists、config-ensure-section

## [1.11.2] - 2026-02-05

### 新增
- README 中的安全段，包含针对敏感文件的 Claude Code 拒绝规则

### 变更
- 安装尊重 `attribution.commit` 设置以兼容 OpenCode（#286）

### 修复
- **严重：** 防止 API 密钥通过 `/gsd:map-codebase` 被提交（#429）
- 规划流水线中强制上下文保真度 —— agent 现在遵循 CONTEXT.md 决策（#326, #216, #206）
- Executor 验证任务完成以防止虚构的成功（#315）
- `/gsd:settings` 期间缺失时自动创建 `config.json`（#264）
- `/gsd:update` 尊重本地与全局安装位置
- Researcher 无论 `commit_docs` 设置如何都写入 RESEARCH.md
- 状态栏崩溃处理、颜色验证、git 暂存规则
- 安装期间更新 Statusline.js 引用（#330）
- 并行化配置设置现在被尊重（#379）
- ASCII 边框绘制与含变音符号的文本内容（#289）
- 移除损坏的 gsd-gemini 链接（404）

## [1.11.1] - 2026-01-31

### 新增
- Git 分支策略配置，三种选项：
  - `none`（默认）：提交到当前分支
  - `phase`：每个 phase 创建分支（`gsd/phase-{N}-{slug}`）
  - `milestone`：每个 milestone 创建分支（`gsd/{version}-{slug}`）
- Milestone 完成时的 squash merge 选项（推荐），以及带历史记录的合并替代方案
- Plan checker 中的上下文合规验证维度 —— 标记计划是否与用户决策矛盾

### 修复
- `/gsd:discuss-phase` 的 CONTEXT.md 现在正确流向所有下游 agent（researcher、planner、checker、修订循环）

## [1.10.1] - 2025-01-30

### 修复
- Gemini CLI agent 加载错误导致命令无法执行

## [1.10.0] - 2026-01-29

### 新增
- 原生 Gemini CLI 支持 —— 使用 `--gemini` 标志安装或从交互式菜单选择
- 新的 `--all` 标志同时为 Claude Code、OpenCode 和 Gemini 安装

### 修复
- 上下文栏现在在实际 80% 限制时显示 100%（之前缩放不正确）

## [1.9.12] - 2025-01-23

### 移除
- `/gsd:whats-new` 命令 —— 使用 `/gsd:update` 替代（显示变更日志并提供取消选项）

### 修复
- 恢复自动发布 GitHub Actions workflow

## [1.9.11] - 2026-01-23

### 变更
- 切换到手动 npm 发布 workflow（移除 GitHub Actions CI/CD）

### 修复
- Discord 徽章现在使用静态格式以确保可靠渲染

## [1.9.10] - 2026-01-23

### 新增
- 安装器完成消息中显示 Discord 社区链接

## [1.9.9] - 2026-01-23

### 新增
- `/gsd:join-discord` 命令快速访问 GSD Discord 社区邀请链接

## [1.9.8] - 2025-01-22

### 新增
- 卸载标志（`--uninstall`）以从全局或本地安装中干净移除 GSD

### 修复
- 上下文文件检测现在匹配文件名变体（同时处理 `CONTEXT.md` 和 `{phase}-CONTEXT.md` 模式）

## [1.9.7] - 2026-01-22

### 修复
- OpenCode 安装器现在使用正确的 XDG 兼容配置路径（`~/.config/opencode/`）而非 `~/.opencode/`
- OpenCode 命令使用扁平结构（`command/gsd-help.md`）匹配 OpenCode 期望的格式
- OpenCode 权限写入 `~/.config/opencode/opencode.json`

## [1.9.6] - 2026-01-22

### 新增
- 交互式运行时选择：安装器现在提示选择 Claude Code、OpenCode 或两者
- 原生 OpenCode 支持：`--opencode` 标志自动将 GSD 转换为 OpenCode 格式
- `--both` 标志在一条命令中同时为 Claude Code 和 OpenCode 安装
- 自动配置 `~/.opencode.json` 权限以实现无缝 GSD 文档访问

### 变更
- 安装流程现在先询问运行时，再询问位置
- 更新 README 包含新的安装选项

## [1.9.5] - 2025-01-22

### 修复
- 子 agent 现在可以访问 MCP 工具（Context7 等） —— Claude Code bug #13898 的解决方法
- 安装器：Escape/Ctrl+C 现在取消而非全局安装
- 安装器：修复 Windows 上的 hook 路径
- 移除 `/gsd:new-project` 输出中的多余反引号

### 变更
- 精简模板和 workflow 中的冗长文档（-170 行）
- 为发布添加 CI/CD 自动化

## [1.9.4] - 2026-01-21

### 变更
- Checkpoint 自动化现在强制执行自动化优先原则：Claude 启动服务器、处理 CLI 安装、修复设置失败后再向用户展示 checkpoint
- 添加服务器生命周期协议（端口冲突处理、后台进程管理）
- 添加 CLI 自动安装处理，含安全安装矩阵
- 添加 pre-checkpoint 故障恢复（在要求用户验证前修复损坏的环境）
- DRY 重构：checkpoints.md 现在是自动化模式的唯一真实来源

## [1.9.2] - 2025-01-21

### 移除
- **代码库智能系统** —— 因过度工程化担忧移除
  - 删除 `/gsd:analyze-codebase` 命令
  - 删除 `/gsd:query-intel` 命令
  - 移除 SQLite 图数据库和 sql.js 依赖（21MB）
  - 移除 intel hook（gsd-intel-index.js、gsd-intel-session.js、gsd-intel-prune.js）
  - 移除实体文件生成和模板

### 修复
- new-project 现在在配置中正确包含 model_profile

## [1.9.0] - 2025-01-20

### 新增
- **模型配置文件** —— `/gsd:set-profile` 用于 quality/balanced/budget agent 配置
- **Workflow 设置** —— `/gsd:settings` 命令用于交互式切换 workflow 行为

### 修复
- 编排器现在在 Task prompt 中内联文件内容（修复 @ 引用的上下文问题）
- Milestone 审计的技术债务已处理
- 所有 hook 现在使用 `gsd-` 前缀以保持一致性（statusline.js → gsd-statusline.js）

## [1.8.0] - 2026-01-19

### 新增
- 未提交规划模式：通过 config.json 中的 `planning.commit_docs: false` 将 `.planning/` 保持为仅本地（不提交到 git）。适用于开源贡献、客户工作或隐私偏好。
- `/gsd:new-project` 现在在初始设置时询问 git 跟踪，让您从一开始就选择不提交规划文档

## [1.7.1] - 2026-01-19

### 修复
- 快速任务的 PLAN 和 SUMMARY 文件现在使用数字前缀（`001-PLAN.md`、`001-SUMMARY.md`），匹配常规 phase 命名约定

## [1.7.0] - 2026-01-19

### 新增
- **快速模式**（`/gsd:quick`） —— 用 GSD 保证执行小型临时任务，但跳过可选 agent（researcher、checker、verifier）。快速任务位于 `.planning/quick/`，在 STATE.md 中有自己的跟踪。

### 变更
- 改进进度条计算，将值钳制在 0-100 范围内
- 更新文档，在 help.md、README.md 和 GSD-STYLE.md 中添加全面的快速模式段

### 修复
- Windows 上运行 hook 时的控制台窗口闪烁
- 空 `--config-dir` 值校验
- 跨 agent 的一致 `allowed-tools` YAML 格式
- 修正 research-phase 标题中的 agent 名称
- 搜索查询示例中移除硬编码的 2025 年
- 移除失效的 gsd-researcher agent 引用
- 将未使用的参考文件集成到文档中

### 内务
- package.json 中添加 homepage 和 bugs 字段

## [1.6.4] - 2026-01-17

### 修复
- WSL2/非 TTY 终端上的安装现在正常工作 —— 检测非交互式 stdin 并自动回退到全局安装
- 安装现在在显示成功勾号前验证文件确实已复制
- 旧版本遗留的 `gsd-notify.sh` hook 现在在安装期间自动移除（包括文件和 settings.json 注册）

## [1.6.3] - 2025-01-17

### 新增
- `/gsd:execute-phase` 的 `--gaps-only` 标志 —— 在 verify-work 发现问题后仅执行缺口关闭计划，消除冗余状态发现

## [1.6.2] - 2025-01-17

### 变更
- README 以更清晰的 6 步 workflow 重构：init → discuss → plan → execute → verify → complete
- Discuss-phase 和 verify-work 现在在核心 workflow 文档中强调为关键步骤
- "Subagent Execution"段替换为"Multi-Agent Orchestration"，解释瘦编排器模式和 30-40% 的上下文效率
- Brownfield 说明整合到"How It Works"顶部的 callout 中，而非单独段落
- Phase 目录现在在 discuss/plan-phase 时创建，而非在 roadmap 创建时

## [1.6.1] - 2025-01-17

### 变更
- 安装器对 GSD 文件夹执行干净安装，移除旧版本的孤立文件
- `/gsd:update` 在更新前显示变更日志并请求确认，明确警告哪些内容会被替换

## [1.6.0] - 2026-01-17

### 变更
- **破坏性变更：** 统一 `/gsd:new-milestone` 流程 —— 现在镜像 `/gsd:new-project`，在单条命令中完成 questioning → research → requirements → roadmap
- Roadmapper agent 现在引用模板而非内联结构以便维护

### 移除
- **破坏性变更：** `/gsd:discuss-milestone` —— 合并到 `/gsd:new-milestone`
- **破坏性变更：** `/gsd:create-roadmap` —— 集成到项目/milestone 流程
- **破坏性变更：** `/gsd:define-requirements` —— 集成到项目/milestone 流程
- **破坏性变更：** `/gsd:research-project` —— 集成到项目/milestone 流程

### 新增
- `/gsd:verify-work` 现在在验证完成后包含下一步路由

## [1.5.30] - 2026-01-17

### 修复
- `plan-phase`、`execute-phase` 和 `audit-milestone` 中的输出模板现在正确渲染 markdown，而非显示字面反引号
- 下一步建议现在在所有路由路径中一致地推荐 `/gsd:discuss-phase` 在 `/gsd:plan-phase` 之前

## [1.5.29] - 2025-01-16

### 变更
- Discuss-phase 现在使用领域感知的问题，对灰色地带进行更深入的探究

### 修复
- Windows hook 现在通过 Node.js 转换工作（statusline、update-check）
- 命令入口点的 phase 输入规范化
- 移除所有平台上阻塞的通知弹窗（gsd-notify）

## [1.5.28] - 2026-01-16

### 变更
- 将 milestone workflow 整合为单条命令
- 将领域专业技能合并到 agent 配置中
- **破坏性变更：** 移除 `/gsd:execute-plan` 命令（使用 `/gsd:execute-phase` 替代）

### 修复
- Phase 目录匹配现在同时处理零填充（05-*）和非填充（5-*）文件夹名称
- Map-codebase agent 输出收集

## [1.5.27] - 2026-01-16

### 修复
- Executor 完成之间编排器的修正现在被提交（之前编排器在 wave 之间进行小幅修正时未提交）

## [1.5.26] - 2026-01-16

### 修复
- 修订后的计划现在在检查器反馈后被提交（之前仅提交初始计划，修订版本未提交）

## [1.5.25] - 2026-01-16

### 修复
- 停止通知 hook 不再显示过时的项目状态（现在仅使用会话范围的 todo）
- Researcher agent 现在可靠地从 discuss-phase 加载 CONTEXT.md

## [1.5.24] - 2026-01-16

### 修复
- 停止通知 hook 现在正确解析 STATE.md 字段（之前始终显示"Ready for input"）
- Planner agent 现在可靠地加载 CONTEXT.md 和 RESEARCH.md 文件

## [1.5.23] - 2025-01-16

### 新增
- 跨平台完成通知 hook（Claude 停止时 Mac/Linux/Windows 提醒）
- Phase researcher 现在从 discuss-phase 加载 CONTEXT.md 以聚焦用户决策的研究

### 修复
- Phase 目录一致的零填充（01-name，而非 1-name）
- 计划文件命名：所有 agent 中恢复 `{phase}-{plan}-PLAN.md` 模式
- Researcher git add 命令中的双路径 bug
- 从下一步建议中移除 `/gsd:research-phase`（使用 `/gsd:plan-phase` 替代）

## [1.5.22] - 2025-01-16

### 新增
- 状态栏更新指示器 —— 在有新版本可用时显示 `⬆ /gsd:update`

### 修复
- Planner 现在在规划完成后更新 ROADMAP.md 占位符

## [1.5.21] - 2026-01-16

### 新增
- GSD 品牌系统用于一致的 UI（checkpoint 框、阶段横幅、状态符号）
- 研究综合 agent，将并行研究整合为 SUMMARY.md

### 变更
- **统一的 `/gsd:new-project` 流程** —— 单条命令处理 questions → research → requirements → roadmap（约 10 分钟）
- 精简 README 以反映精简的 workflow：new-project → plan-phase → execute-phase
- 在规划前添加可选的 `/gsd:discuss-phase` 文档用于 UI/UX/行为决策

### 修复
- verify-work 现在显示清晰的 checkpoint 框和操作提示（"输入 'pass' 或描述问题"）
- Planner 使用正确的 `{phase}-{plan}-PLAN.md` 命名约定
- Planner 不再在输出中暴露内部 `user_setup`
- Research synthesizer 一起提交所有研究文件（非单独提交）
- Project researcher agent 不再能提交（编排器处理提交）
- Roadmap 在提交前需要显式用户批准

## [1.5.20] - 2026-01-16

### 修复
- 研究不再基于 roadmap 创建期间过早的"Research: Unlikely"预测而跳过。`--skip-research` 标志在需要时提供显式控制。

### 移除
- Roadmap phase 模板中的 `Research: Likely/Unlikely` 字段
- Roadmap 创建 workflow 中的 `detect_research_needs` 步骤
- Planner agent 中基于 roadmap 的研究跳过逻辑

## [1.5.19] - 2026-01-16

### 变更
- `/gsd:discuss-phase` 重新设计，含智能灰色区域分析 —— 分析 phase 以识别可讨论区域（UI、UX、Behavior 等），呈现多选供用户控制，对每个区域进行深入提问
- 显式范围护栏防止讨论期间的范围蔓延 —— 捕获延迟的想法而不立即行动
- CONTEXT.md 模板重构为决策导向（领域边界、按类别分类的决策、Claude 的自由裁量权、延迟的想法）
- 下游感知：discuss-phase 现在明确记录 CONTEXT.md 供给 researcher 和 planner agent
- `/gsd:plan-phase` 现在集成研究 —— 在规划前生成 `gsd-phase-researcher`，除非研究已存在或使用了 `--skip-research` 标志

## [1.5.18] - 2026-01-16

### 新增
- **计划验证循环** —— 计划在执行前经过 planner → checker → revise 循环验证
  - 新的 `gsd-plan-checker` agent（744 行）验证计划是否能达成 phase 目标
  - 六个验证维度：需求覆盖、任务完整性、依赖正确性、关键链接、范围合理性、must_haves 推导
  - 最多 3 次修订迭代后升级给用户
  - `--skip-verify` 标志供有经验的用户绕过验证
- **专用 planner agent** —— `gsd-planner`（1,319 行）整合所有规划专业知识
  - 完整方法论：发现层级、任务分解、依赖图、范围估算、目标逆向分析
  - 处理检查器反馈的修订模式
  - TDD 集成和 checkpoint 模式
- **状态栏集成** —— 上下文使用量、模型和当前任务显示

### 变更
- `/gsd:plan-phase` 重构为瘦编排器模式（310 行）
  - 生成 `gsd-planner` 进行规划，`gsd-plan-checker` 进行验证
  - 用户在 agent 生成之间看到状态（而非黑箱）
- 规划引用弃用，重定向到 `gsd-planner` agent 段
  - `plan-format.md`、`scope-estimation.md`、`goal-backward.md`、`principles.md`
  - `workflows/plan-phase.md`

### 修复
- 移除僵尸 `gsd-milestone-auditor` agent（在正确删除后意外重新添加）

### 移除
- Phase 99 废弃测试文件

## [1.5.17] - 2026-01-15

### 新增
- 新的 `/gsd:update` 命令 —— 检查更新、安装并显示变更内容（比原始 `npx get-shit-done-cc` 更好的 UX）

## [1.5.16] - 2026-01-15

### 新增
- 新的 `gsd-researcher` agent（915 行），含完整研究方法论、4 种研究模式（生态、可行性、实现、比较）、来源层级和验证协议
- 新的 `gsd-debugger` agent（990 行），含科学调试方法论、假设检验和 7+ 种调查技术
- 用于 brownfield 代码库分析的新 `gsd-codebase-mapper` agent
- 仅上下文生成的研究子 agent prompt 模板

### 变更
- `/gsd:research-phase` 重构为瘦编排器 —— 现在向 gsd-researcher agent 注入丰富上下文（关键洞察框架、下游消费者信息、质量门）
- `/gsd:research-project` 重构为生成 4 个并行 gsd-researcher agent，含 milestone 感知上下文（greenfield vs v1.1+）和 roadmap 含义指导
- `/gsd:debug` 重构为瘦编排器（149 行） —— 生成含完整调试专业知识的 gsd-debugger agent
- `/gsd:new-milestone` 现在显式引用 MILESTONE-CONTEXT.md

### 弃用
- `workflows/research-phase.md` —— 合并到 gsd-researcher agent
- `workflows/research-project.md` —— 合并到 gsd-researcher agent
- `workflows/debug.md` —— 合并到 gsd-debugger agent
- `references/research-pitfalls.md` —— 合并到 gsd-researcher agent
- `references/debugging.md` —— 合并到 gsd-debugger agent
- `references/debug-investigation.md` —— 合并到 gsd-debugger agent

## [1.5.15] - 2025-01-15

### 修复
- **Agent 现在正确安装** —— `agents/` 文件夹（gsd-executor、gsd-verifier、gsd-integration-checker、gsd-milestone-auditor）之前缺失于 npm 包中，现已包含

### 变更
- 将 `/gsd:plan-fix` 合并到 `/gsd:plan-phase --gaps` 以简化 workflow
- UAT 文件写入现在批量处理而非逐响应处理，以提高性能

## [1.5.14] - 2025-01-15

### 修复
- Plan-phase 现在始终在规划后路由到 `/gsd:execute-phase`，即使是单计划 phase

## [1.5.13] - 2026-01-15

### 修复
- `/gsd:new-milestone` 现在将研究和需求路径作为平等选项呈现，匹配 `/gsd:new-project` 格式

## [1.5.12] - 2025-01-15

### 变更
- **Milestone 循环重构为正确的需求流：**
  - `complete-milestone` 现在归档并删除 ROADMAP.md 和 REQUIREMENTS.md（为下一个 milestone 重新开始）
  - `new-milestone` 现在是"brownfield new-project" —— 用新目标更新 PROJECT.md，路由到 define-requirements
  - `discuss-milestone` 现在在 `new-milestone` 之前必须执行（创建上下文文件）
  - `research-project` 是 milestone 感知的 —— 聚焦新功能，忽略已验证的需求
  - `create-roadmap` 从上一个 milestone 继续 phase 编号
  - 流程：complete → discuss → new-milestone → research → requirements → roadmap

### 修复
- `MILESTONE-AUDIT.md` 现在版本化为 `v{version}-MILESTONE-AUDIT.md` 并在完成时归档
- `progress` 现在在 milestone 之间正确路由到 `/gsd:discuss-milestone`（路由 F）

## [1.5.11] - 2025-01-15

### 变更
- Verifier 在重新验证时复用先前的 must-haves，而非重新推导，深度验证聚焦失败项，对通过项进行快速回归检查

## [1.5.10] - 2025-01-15

### 变更
- Milestone 审计现在读取现有的 phase VERIFICATION.md 文件而非重新验证每个 phase，聚合技术债务和延迟的缺口，添加 `tech_debt` 状态用于非阻塞的累积债务

### 修复
- VERIFICATION.md 现在与 ROADMAP.md、STATE.md 和 REQUIREMENTS.md 一起包含在 phase 完成提交中

## [1.5.9] - 2025-01-15

### 新增
- Milestone 审计系统（`/gsd:audit-milestone`）用于通过并行验证 agent 验证 milestone 完成情况

### 变更
- Checkpoint 显示格式改进，含框标题和不可错过的"→ 您的操作："提示
- 子 agent 颜色更新（executor：黄色，integration-checker：蓝色）
- Execute-phase 现在在 milestone 完成时推荐 `/gsd:audit-milestone`

### 修复
- Research-phase 不再按领域类型设置门槛

### 移除
- 领域专业知识功能（`~/.claude/skills/expertise/`） —— 是个人工具，其他用户不可用

## [1.5.8] - 2025-01-15

### 新增
- 验证循环：发现缺口时，verifier 生成修复计划，在重新验证前自动执行

### 变更
- `gsd-executor` 子 agent 颜色从红色改为蓝色

## [1.5.7] - 2025-01-15

### 新增
- `gsd-executor` 子 agent：用于计划执行的专用 agent，内置完整 workflow 逻辑
- `gsd-verifier` 子 agent：目标逆向验证，检查 phase 目标是否实际达成（而非仅任务完成）
- Phase 验证：phase 完成时自动运行验证以捕获桩和不完整实现
- 目标逆向规划参考：从目标推导 must-haves 的文档

### 变更
- execute-plan 和 execute-phase 现在生成 `gsd-executor` 子 agent 而非使用内联 workflow
- Roadmap 和规划 workflow 增强了目标逆向分析

### 移除
- 过时的模板（`checkpoint-resume.md`、`subagent-task-prompt.md`） —— 逻辑现在在子 agent 中

### 修复
- 更新剩余的 `general-purpose` 子 agent 引用为 `gsd-executor`

## [1.5.6] - 2025-01-15

### 变更
- README：将流程分离为独立步骤（1 → 1.5 → 2 → 3 → 4 → 5），使 `research-project` 明确为可选，`define-requirements` 为必选
- README：研究推荐用于质量；仅在追求速度时跳过

### 修复
- execute-phase：Phase 元数据（时间、wave 信息）现在打包为单次提交，而非单独提交

## [1.5.5] - 2025-01-15

### 变更
- README 现在记录 `research-project` → `define-requirements` 流程（`create-roadmap` 前可选但推荐）
- 命令段重组为 7 个分组表（设置、执行、验证、里程碑、Phase 管理、会话、工具）以便浏览
- 上下文工程表现在包含 `research/` 和 `REQUIREMENTS.md`

## [1.5.4] - 2025-01-15

### 变更
- 研究阶段现在加载 REQUIREMENTS.md 以聚焦具体需求的研究（例如"电子邮件验证"），而非仅高级 roadmap 描述

## [1.5.3] - 2025-01-15

### 变更
- **execute-phase 叙述**：编排器现在在生成 agent 前描述每个 wave 构建的内容，并在完成后总结构建的内容。不再盯着不透明的状态更新。
- **new-project 流程**：现在提供两条路径 —— 先研究（推荐）或直接定义需求（熟悉领域的快速路径）
- **define-requirements**：无需事先研究即可工作。当 FEATURES.md 不存在时通过对话收集需求。

### 移除
- 失效的 `/gsd:status` 命令（引用了废弃的后台 agent 模型）
- 未使用的 `agent-history.md` 模板
- 含旧 execute-phase 版本的 `_archive/` 目录

## [1.5.2] - 2026-01-15

### 新增
- 需求可追溯性：roadmap phase 现在包含 `Requirements:` 字段，列出它们覆盖的 REQ-ID
- plan-phase 加载 REQUIREMENTS.md 并在规划前显示 phase 特定的需求
- Phase 完成时需求自动标记为 Complete

### 变更
- Workflow 偏好（mode、depth、parallelization）现在在单个提示中询问，而非 3 个单独的问题
- define-requirements 在提交前内联显示完整需求列表（而非仅计数）
- Research-project 和 workflow 都对齐指向 define-requirements 作为下一步

### 修复
- 需求状态现在由编排器（命令）更新，而非子 agent workflow（后者无法确定 phase 完成）

## [1.5.1] - 2026-01-14

### 变更
- Research agent 直接写入自己的文件（STACK.md、FEATURES.md、ARCHITECTURE.md、PITFALLS.md）而非将结果返回给编排器
- 精简 principles.md 并在核心命令中动态加载

## [1.5.0] - 2026-01-14

### 新增
- 新的 `/gsd:research-project` 命令用于 roadmap 前的生态研究 —— 在您确定 roadmap 前生成并行 agent 调查技术栈、功能、架构和陷阱
- 新的 `/gsd:define-requirements` 命令从研究结果界定 v1 需求 —— 将"这个领域存在什么"转化为"我们要构建什么"
- 需求可追溯性：phase 现在映射到特定需求 ID，含 100% 覆盖验证

### 变更
- **破坏性变更：** 新项目流程现在为：`new-project → research-project → define-requirements → create-roadmap`
- Roadmap 创建现在需要 REQUIREMENTS.md 并验证所有 v1 需求映射到 phase
- 精简 new-project 的问题为四个核心（愿景、核心优先级、边界、约束）

## [1.4.29] - 2026-01-14

### 移除
- 删除过时的 `_archive/execute-phase.md` 和 `status.md` 命令

## [1.4.28] - 2026-01-14

### 修复
- 恢复完整的 checkpoint 文档，含验证、决策和授权门的完整示例
- 修复 execute-plan 命令使用新的继续 agent 而非损坏的恢复模式
- 三种 checkpoint 类型的丰富展示格式现已文档化

### 变更
- 精简 execute-phase 命令，正确委托 checkpoint 处理给 workflow

## [1.4.27] - 2025-01-14

### 修复
- 恢复计划/phase 执行完成后的"下一步操作"命令 —— 编排器模式转换无意中移除了可复制粘贴的下一步路由

## [1.4.26] - 2026-01-14

### 新增
- 从 git 回填的完整变更日志历史（66 个历史版本，从 1.0.0 到 1.4.23）

## [1.4.25] - 2026-01-14

### 新增
- 新的 `/gsd:whats-new` 命令显示自安装版本以来的变更
- 安装期间写入 VERSION 文件用于版本跟踪
- CHANGELOG.md 现在包含在包安装中

## [1.4.24] - 2026-01-14

### 新增
- USER-SETUP.md 模板用于外部服务配置

### 移除
- **破坏性变更：** ISSUES.md 系统（被 phase 范围的 UAT 问题和 TODO 替代）

## [1.4.23] - 2026-01-14

### 变更
- 移除失效的 ISSUES.md 系统代码

## [1.4.22] - 2026-01-14

### 新增
- 调试调查的子 agent 隔离，含 checkpoint 支持

### 修复
- DEBUG_DIR 路径常量以防止调试 workflow 中的拼写错误

## [1.4.21] - 2026-01-14

### 修复
- 将 SlashCommand 工具添加到 plan-fix allowed-tools

## [1.4.20] - 2026-01-14

### 修复
- 标准化调试文件命名约定
- Debug workflow 现在正确调用 execute-plan

## [1.4.19] - 2026-01-14

### 修复
- 在 plan-fix 中自动诊断问题而非提供选择

## [1.4.18] - 2026-01-14

### 新增
- Plan-fix 执行前的并行诊断

## [1.4.17] - 2026-01-14

### 变更
- 重新设计 verify-work 为对话式 UAT，含持久化状态

## [1.4.16] - 2026-01-13

### 新增
- execute-plan 中交互模式的预执行摘要
- 规划时预计算的 wave 编号

## [1.4.15] - 2026-01-13

### 新增
- README 头部添加上下文腐化解释

## [1.4.14] - 2026-01-13

### 变更
- YOLO 模式现在是 new-project 中推荐的默认

## [1.4.13] - 2026-01-13

### 修复
- Brownfield 流程文档
- 移除已弃用的 resume-task 引用

## [1.4.12] - 2026-01-13

### 变更
- execute-phase 现在推荐为首要执行命令

## [1.4.11] - 2026-01-13

### 修复
- Checkpoint 现在使用新的继续 agent 而非恢复

## [1.4.10] - 2026-01-13

### 变更
- execute-plan 转换为编排器模式以提高性能

## [1.4.9] - 2026-01-13

### 变更
- 从 execute-phase 编排器中移除仅子 agent 的上下文

### 修复
- 从 discuss-phase 中移除"什么不在范围内"问题

## [1.4.8] - 2026-01-13

### 新增
- plan-phase 文档中恢复 TDD 推理解释

## [1.4.7] - 2026-01-13

### 新增
- execute-phase 中执行前加载项目状态

### 修复
- 并行执行标记为推荐，而非实验性

## [1.4.6] - 2026-01-13

### 新增
- 生成 agent 的 checkpoint 暂停/恢复
- execute-phase 中的偏差规则、提交规则和 workflow 引用

## [1.4.5] - 2026-01-13

### 新增
- 含依赖图的并行优先规划
- 长时间运行 phase 的 checkpoint 恢复能力
- `.claude/rules/` 目录用于自动加载贡献规则

### 变更
- execute-phase 使用基于 wave 的阻塞执行

## [1.4.4] - 2026-01-13

### 修复
- 多个活动调试会话的内联列表

## [1.4.3] - 2026-01-13

### 新增
- `/gsd:debug` 命令用于含持久化状态的系统调试

## [1.4.2] - 2026-01-13

### 修复
- 安装验证步骤澄清

## [1.4.1] - 2026-01-13

### 新增
- 通过 `/gsd:execute-phase` 的并行 phase 执行
- `/gsd:plan-phase` 中的并行感知规划
- `/gsd:status` 命令用于并行 agent 监控
- config.json 中的并行化配置
- 基于依赖图的 wave 并行执行

### 变更
- 将 `execute-phase.md` workflow 重命名为 `execute-plan.md` 以提高清晰度
- Plan frontmatter 现在包含 `wave`、`depends_on`、`files_modified`、`autonomous`

## [1.4.0] - 2026-01-12

### 新增
- 完整的并行 phase 执行系统
- Plan 模板中的并行化 frontmatter
- 并行任务调度的依赖分析
- 支持并行执行的 agent 历史模式 v1.2

### 变更
- 计划现在可以指定 wave 编号和依赖关系
- execute-phase 按 wave 编排多个子 agent

## [1.3.34] - 2026-01-11

### 新增
- `/gsd:add-todo` 和 `/gsd:check-todos` 用于会话中的想法捕获

## [1.3.33] - 2026-01-11

### 修复
- 十进制 phase 编号一致的零填充（例如 01.1）

### 变更
- 移除过时的 .claude-plugin 目录

## [1.3.32] - 2026-01-10

### 新增
- `/gsd:resume-task` 用于恢复被中断的子 agent 执行

## [1.3.31] - 2026-01-08

### 新增
- 安全、性能和可观测性的规划原则
- README 中的 Pro 模式段

## [1.3.30] - 2026-01-08

### 新增
- 计划执行后出现 verify-work 选项

## [1.3.29] - 2026-01-08

### 新增
- `/gsd:verify-work` 用于对话式 UAT 验证
- `/gsd:plan-fix` 用于修复 UAT 问题
- UAT 问题模板

## [1.3.28] - 2026-01-07

### 新增
- 用于多账户设置的 `--config-dir` CLI 参数
- `/gsd:remove-phase` 命令

### 修复
- --config-dir 边缘情况的校验

## [1.3.27] - 2026-01-07

### 新增
- 推荐权限模式文档

### 修复
- Phase/milestone 完成路由前强制执行强制验证

## [1.3.26] - 2026-01-06

### 新增
- Claude Code 市场插件支持

### 修复
- Phase 产物在创建时提交

## [1.3.25] - 2026-01-06

### 修复
- Milestone 讨论上下文在 /clear 后保持

## [1.3.24] - 2026-01-06

### 新增
- `CLAUDE_CONFIG_DIR` 环境变量支持

## [1.3.23] - 2026-01-06

### 新增
- Docker/CI 的非交互安装标志（`--global`、`--local`）

## [1.3.22] - 2026-01-05

### 变更
- 移除未使用的 auto.md 命令

## [1.3.21] - 2026-01-05

### 变更
- TDD 功能使用专用计划以保证完整上下文质量

## [1.3.20] - 2026-01-05

### 新增
- 逐任务原子提交以提高 AI 可观测性

## [1.3.19] - 2026-01-05

### 修复
- 用显式说明澄清 create-milestone.md 文件位置

## [1.3.18] - 2026-01-05

### 新增
- 含依赖图元数据的 YAML frontmatter 模式
- 通过 frontmatter 依赖图的智能上下文组装

## [1.3.17] - 2026-01-04

### 修复
- 澄清 depth 控制压缩，而非规划中的膨胀

## [1.3.16] - 2026-01-04

### 新增
- 规划深度参数（`--depth=1-5`）

## [1.3.15] - 2026-01-01

### 修复
- TDD 参考在命令中直接加载

## [1.3.14] - 2025-12-31

### 新增
- 含检测、注释和执行流的 TDD 集成

## [1.3.13] - 2025-12-29

### 修复
- 恢复确定性 bash 命令
- 移除冗余的 decision_gate

## [1.3.12] - 2025-12-29

### 修复
- 恢复 plan-format.md 作为输出模板

## [1.3.11] - 2025-12-29

### 变更
- plan-phase workflow 减少 70% 上下文
- 将 CLI 自动化合并到 checkpoint 中
- 压缩 scope-estimation（减少 74%）和 plan-phase.md（减少 66%）

## [1.3.10] - 2025-12-29

### 修复
- offer_next 步骤中显式计划数量检查

## [1.3.9] - 2025-12-27

### 新增
- 增量更新的渐进式 PROJECT.md 系统

## [1.3.8] - 2025-12-18

### 新增
- README 中的 brownfield/现有项目段

## [1.3.7] - 2025-12-18

### 修复
- 改进增量代码库映射更新

## [1.3.6] - 2025-12-18

### 新增
- 代码库映射输出中包含文件路径

## [1.3.5] - 2025-12-17

### 修复
- 移除代码库映射中任意的 100 行限制

## [1.3.4] - 2025-12-17

### 修复
- Next Up 命令的内联代码（避免嵌套歧义）

## [1.3.3] - 2025-12-17

### 修复
- 检查 PROJECT.md 而非 .planning/ 目录以检测现有项目

## [1.3.2] - 2025-12-17

### 新增
- map-codebase workflow 中的 git 提交步骤

## [1.3.1] - 2025-12-17

### 新增
- help 和 README 中的 `/gsd:map-codebase` 文档

## [1.3.0] - 2025-12-17

### 新增
- 用于 brownfield 项目分析的 `/gsd:map-codebase` 命令
- 代码库映射模板（技术栈、架构、结构、约定、测试、集成、关注点）
- 代码库分析的并行 Explore agent 编排
- Brownfield 集成到 GSD workflow

### 变更
- 改进含上下文和视觉层次的继续 UI

### 修复
- 非 DSP 用户的权限错误（移除 shell 上下文）
- 第一个问题现在是自由文本，而非 AskUserQuestion

## [1.2.13] - 2025-12-17

### 新增
- 改进含上下文和视觉层次的继续 UI

## [1.2.12] - 2025-12-17

### 修复
- 第一个问题应为自由文本，而非 AskUserQuestion

## [1.2.11] - 2025-12-17

### 修复
- 非 DSP 用户的权限错误（移除 shell 上下文）

## [1.2.10] - 2025-12-16

### 修复
- 内联命令调用替换为清除后粘贴模式

## [1.2.9] - 2025-12-16

### 修复
- Git init 在当前目录运行

## [1.2.8] - 2025-12-16

### 变更
- Phase 数量从工作范围推导，而非任意限制

## [1.2.7] - 2025-12-16

### 修复
- 强制所有探索问题使用 AskUserQuestion

## [1.2.6] - 2025-12-16

### 变更
- 内部重构

## [1.2.5] - 2025-12-16

### 变更
- 用于 yolo/interactive 分支的 `<if mode>` 标签

## [1.2.4] - 2025-12-16

### 修复
- 过时的 CONTEXT.md 引用更新为新愿景结构

## [1.2.3] - 2025-12-16

### 修复
- help 和 discuss-milestone 中移除企业语言

## [1.2.2] - 2025-12-16

### 修复
- new-project 完成以行内呈现而非作为问题

## [1.2.1] - 2025-12-16

### 修复
- 恢复提问流中决策门的 AskUserQuestion

## [1.2.0] - 2025-12-15

### 变更
- 研究 workflow 实现为 Claude Code 上下文注入

## [1.1.2] - 2025-12-15

### 修复
- YOLO 模式现在跳过 plan-phase 中的确认门

## [1.1.1] - 2025-12-15

### 新增
- 新研究 workflow 的 README 文档

## [1.1.0] - 2025-12-15

### 新增
- Roadmap 前的研究 workflow
- 用于利基领域生态发现的 `/gsd:research-phase`
- 含 workflow 和模板的 `/gsd:research-project` 命令
- 含研究感知 workflow 的 `/gsd:create-roadmap` 命令
- 研究子 agent prompt 模板

### 变更
- new-project 拆分仅创建 PROJECT.md + config.json
- 提问重写为思考伙伴，而非面试官

## [1.0.11] - 2025-12-15

### 新增
- 用于利基领域生态发现的 `/gsd:research-phase`

## [1.0.10] - 2025-12-15

### 修复
- discuss-phase 命令中的范围蔓延预防

## [1.0.9] - 2025-12-15

### 新增
- plan-phase 命令中加载 Phase CONTEXT.md

## [1.0.8] - 2025-12-15

### 变更
- PLAN.md 包含在 phase 完成提交中

## [1.0.7] - 2025-12-15

### 新增
- 本地安装的路径替换

## [1.0.6] - 2025-12-15

### 变更
- 内部改进

## [1.0.5] - 2025-12-15

### 新增
- 设置期间的全局/本地安装提示

### 修复
- 修正 bin 路径（移除 ./）
- 忽略 .DS_Store

## [1.0.4] - 2025-12-15

### 修复
- Bin 名称和移除循环依赖

## [1.0.3] - 2025-12-15

### 新增
- 规划 workflow 中的 TDD 指导

## [1.0.2] - 2025-12-15

### 新增
- Issue 分诊系统防止延迟问题堆积

## [1.0.1] - 2025-12-15

### 新增
- 初始 npm 包发布

## [1.0.0] - 2025-12-14

### 新增
- GSD（Get Shit Done）meta-prompting 系统初始发布
- 核心 slash 命令：`/gsd:new-project`、`/gsd:discuss-phase`、`/gsd:plan-phase`、`/gsd:execute-phase`
- PROJECT.md 和 STATE.md 模板
- 基于 phase 的开发 workflow
- 自主执行的 YOLO 模式
- 含 checkpoint 的交互模式

[Unreleased]: https://github.com/gsd-build/get-shit-done/compare/v1.30.0...HEAD
[1.30.0]: https://github.com/gsd-build/get-shit-done/releases/tag/v1.30.0
[1.29.0]: https://github.com/gsd-build/get-shit-done/releases/tag/v1.29.0
[1.28.0]: https://github.com/gsd-build/get-shit-done/releases/tag/v1.28.0
[1.27.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.27.0
[1.26.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.26.0
[1.25.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.25.0
[1.24.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.24.0
[1.23.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.23.0
[1.22.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.22.4
[1.22.3]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.22.3
[1.22.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.22.2
[1.22.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.22.1
[1.22.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.22.0
[1.21.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.21.1
[1.21.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.21.0
[1.20.6]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.20.6
[1.20.5]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.20.5
[1.20.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.20.4
[1.20.3]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.20.3
[1.20.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.20.2
[1.20.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.20.1
[1.20.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.20.0
[1.19.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.19.2
[1.19.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.19.1
[1.19.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.19.0
[1.18.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.18.0
[1.17.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.17.0
[1.16.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.16.0
[1.15.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.15.0
[1.14.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.14.0
[1.13.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.13.0
[1.12.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.12.1
[1.12.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.12.0
[1.11.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.11.2
[1.11.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.11.0
[1.10.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.10.1
[1.10.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.10.0
[1.9.12]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.12
[1.9.11]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.11
[1.9.10]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.10
[1.9.9]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.9
[1.9.8]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.8
[1.9.7]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.7
[1.9.6]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.6
[1.9.5]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.5
[1.9.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.4
[1.9.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.2
[1.9.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.9.0
[1.8.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.8.0
[1.7.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.7.1
[1.7.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.7.0
[1.6.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.6.4
[1.6.3]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.6.3
[1.6.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.6.2
[1.6.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.6.1
[1.6.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.6.0
[1.5.30]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.30
[1.5.29]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.29
[1.5.28]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.28
[1.5.27]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.27
[1.5.26]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.26
[1.5.25]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.25
[1.5.24]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.24
[1.5.23]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.23
[1.5.22]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.22
[1.5.21]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.21
[1.5.20]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.20
[1.5.19]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.19
[1.5.18]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.18
[1.5.17]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.17
[1.5.16]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.16
[1.5.15]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.15
[1.5.14]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.14
[1.5.13]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.13
[1.5.12]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.12
[1.5.11]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.11
[1.5.10]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.10
[1.5.9]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.9
[1.5.8]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.8
[1.5.7]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.7
[1.5.6]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.6
[1.5.5]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.5
[1.5.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.4
[1.5.3]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.3
[1.5.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.2
[1.5.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.1
[1.5.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.5.0
[1.4.29]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.29
[1.4.28]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.28
[1.4.27]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.27
[1.4.26]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.26
[1.4.25]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.25
[1.4.24]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.24
[1.4.23]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.23
[1.4.22]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.22
[1.4.21]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.21
[1.4.20]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.20
[1.4.19]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.19
[1.4.18]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.18
[1.4.17]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.17
[1.4.16]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.16
[1.4.15]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.15
[1.4.14]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.14
[1.4.13]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.13
[1.4.12]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.12
[1.4.11]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.11
[1.4.10]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.10
[1.4.9]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.9
[1.4.8]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.8
[1.4.7]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.7
[1.4.6]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.6
[1.4.5]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.5
[1.4.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.4
[1.4.3]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.3
[1.4.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.2
[1.4.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.1
[1.4.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.4.0
[1.3.34]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.34
[1.3.33]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.33
[1.3.32]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.32
[1.3.31]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.31
[1.3.30]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.30
[1.3.29]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.29
[1.3.28]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.28
[1.3.27]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.27
[1.3.26]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.26
[1.3.25]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.25
[1.3.24]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.24
[1.3.23]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.23
[1.3.22]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.22
[1.3.21]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.21
[1.3.20]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.20
[1.3.19]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.19
[1.3.18]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.18
[1.3.17]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.17
[1.3.16]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.16
[1.3.15]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.15
[1.3.14]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.14
[1.3.13]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.13
[1.3.12]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.12
[1.3.11]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.11
[1.3.10]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.10
[1.3.9]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.9
[1.3.8]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.8
[1.3.7]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.7
[1.3.6]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.6
[1.3.5]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.5
[1.3.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.4
[1.3.3]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.3
[1.3.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.2
[1.3.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.1
[1.3.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.3.0
[1.2.13]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.13
[1.2.12]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.12
[1.2.11]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.11
[1.2.10]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.10
[1.2.9]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.9
[1.2.8]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.8
[1.2.7]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.7
[1.2.6]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.6
[1.2.5]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.5
[1.2.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.4
[1.2.3]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.3
[1.2.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.2
[1.2.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.1
[1.2.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.2.0
[1.1.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.1.2
[1.1.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.1.1
[1.1.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.1.0
[1.0.11]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.11
[1.0.10]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.10
[1.0.9]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.9
[1.0.8]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.8
[1.0.7]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.7
[1.0.6]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.6
[1.0.5]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.5
[1.0.4]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.4
[1.0.3]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.3
[1.0.2]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.2
[1.0.1]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.1
[1.0.0]: https://github.com/glittercowboy/get-shit-done/releases/tag/v1.0.0
