<purpose>

自主驱动所有剩余的 milestone phases。对每个未完成的 phase：discuss → plan → execute，使用 Skill() 扁平调用。仅在用户明确决策时暂停（灰色区域接受、阻塞项、验证请求）。每个 phase 完成后重新读取 ROADMAP.md 以捕获动态插入的 phases。

</purpose>

<required_reading>

在开始之前，读取调用 prompt 的 execution_context 中引用的所有文件。

</required_reading>

<process>

<step name="initialize" priority="first">

## 1. 初始化

从 `$ARGUMENTS` 解析 `--from N` 标志：

```bash
FROM_PHASE=""
if echo "$ARGUMENTS" | grep -qE '\-\-from\s+[0-9]'; then
  FROM_PHASE=$(echo "$ARGUMENTS" | grep -oE '\-\-from\s+[0-9]+\.?[0-9]*' | awk '{print $2}')
fi
```

通过 milestone 级 init 引导：

```bash
INIT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init milestone-op)
if [[ "$INIT" == @file:* ]]; then INIT=$(cat "${INIT#@file:}"); fi
```

解析 JSON：`milestone_version`、`milestone_name`、`phase_count`、`completed_phases`、`roadmap_exists`、`state_exists`、`commit_docs`。

**如果 `roadmap_exists` 为 false：** 错误——"未找到 ROADMAP.md。请先运行 `/gsd:new-milestone`。"
**如果 `state_exists` 为 false：** 错误——"未找到 STATE.md。请先运行 `/gsd:new-milestone`。"

展示启动 banner：

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GSD ► 自主模式
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

 Milestone: {milestone_version} — {milestone_name}
 Phases: 共 {phase_count} 个，已完成 {completed_phases} 个
```

如果设置了 `FROM_PHASE`，显示：`从 phase ${FROM_PHASE} 开始`

</step>

<step name="discover_phases">

## 2. 发现 Phases

运行 phase 发现：

```bash
ROADMAP=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap analyze)
```

解析 JSON `phases` 数组。

**过滤未完成的 phases：** 仅保留 `disk_status !== "complete"` 或 `roadmap_complete === false` 的 phases。

**应用 `--from N` 过滤器：** 如果提供了 `FROM_PHASE`，额外过滤掉 `number < FROM_PHASE` 的 phases（使用数字比较——支持如 "5.1" 的小数 phases）。

**按 `number` 升序排列。**

**如果没有未完成的 phases：**

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GSD ► 自主模式 ▸ 完成 🎉
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

 所有 phases 已完成！没有剩余工作。
```

干净退出。

**展示 phase 计划：**

```
## Phase 计划

| # | Phase | 状态 |
|---|-------|------|
| 5 | Skill 脚手架与 Phase 发现 | 进行中 |
| 6 | 智能讨论 | 未开始 |
| 7 | 自动链优化 | 未开始 |
| 8 | 生命周期编排 | 未开始 |
```

**获取每个 phase 的详情：**

```bash
DETAIL=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap get-phase ${PHASE_NUM})
```

从每个 phase 提取 `phase_name`、`goal`、`success_criteria`。存储以供 execute_phase 和转换消息使用。

</step>

<step name="execute_phase">

## 3. 执行 Phase

对当前 phase，展示进度 banner：

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GSD ► 自主模式 ▸ Phase {N}/{T}: {名称} [████░░░░] {P}%
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

其中 N = 当前 phase 编号（来自 ROADMAP，如 6），T = milestone 总 phase 数（来自初始化步骤解析的 `phase_count`，如 8），P = 到目前为止完成的所有 milestone phases 的百分比。P 计算方式：（最近 `roadmap analyze` 中 `disk_status` 为 "complete" 的 phase 数 / T × 100）。进度条使用 █ 表示填充段，░ 表示空段（8 字符宽）。

**3a. 智能讨论**

检查此 phase 是否已存在 CONTEXT.md：

```bash
PHASE_STATE=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init phase-op ${PHASE_NUM})
```

从 JSON 解析 `has_context`。

**如果 has_context 为 true：** 跳过讨论——上下文已收集。显示：

```
Phase ${PHASE_NUM}：上下文已存在——跳过讨论。
```

继续到 3b。

**如果 has_context 为 false：** 检查讨论是否通过设置禁用：

```bash
SKIP_DISCUSS=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" config-get workflow.skip_discuss 2>/dev/null || echo "false")
```

**如果 SKIP_DISCUSS 为 `true`：** 完全跳过讨论——ROADMAP phase 描述即为规格。显示：

```
Phase ${PHASE_NUM}：讨论已跳过（workflow.skip_discuss=true）——使用 ROADMAP phase 目标作为规格。
```

写入最小化的 CONTEXT.md 以便下游 plan-phase 有有效输入。获取 phase 详情：

```bash
DETAIL=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap get-phase ${PHASE_NUM})
```

从 JSON 提取 `goal` 和 `requirements`。写入 `${phase_dir}/${padded_phase}-CONTEXT.md`：

```markdown
# Phase {PHASE_NUM}: {Phase 名称} - 上下文

**收集日期：** {date}
**状态：** 准备规划
**模式：** 自动生成（通过 workflow.skip_discuss 跳过讨论）

<domain>
## Phase 边界

{来自 ROADMAP phase 描述的 goal}

</domain>

<decisions>
## 实现决策

### Claude 自行决定
所有实现选择由 Claude 自行决定——讨论 phase 已按用户设置跳过。使用 ROADMAP phase 目标、成功标准和代码库约定指导决策。

</decisions>

<code_context>
## 现有代码洞察

代码库上下文将在 plan-phase 研究阶段收集。

</code_context>

<specifics>
## 具体想法

无具体需求——讨论 phase 已跳过。参考 ROADMAP phase 描述和成功标准。

</specifics>

<deferred>
## 延期想法

无——讨论 phase 已跳过。

</deferred>
```

提交最小化上下文：

```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs(${PADDED_PHASE}): 自动生成上下文（讨论已跳过）" --files "${phase_dir}/${padded_phase}-CONTEXT.md"
```

继续到 3b。

**如果 SKIP_DISCUSS 为 `false`（或未设置）：** 执行此 phase 的 smart_discuss 步骤。

smart_discuss 完成后，验证上下文已写入：

```bash
PHASE_STATE=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init phase-op ${PHASE_NUM})
```

检查 `has_context`。如果为 false → 转到 handle_blocker："Phase ${PHASE_NUM} 的智能讨论未生成 CONTEXT.md。"

**3a.5. UI 设计合约（前端 Phases）**

检查此 phase 是否有前端指示以及 UI-SPEC 是否已存在：

```bash
PHASE_SECTION=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap get-phase ${PHASE_NUM} 2>/dev/null)
echo "$PHASE_SECTION" | grep -iE "UI|interface|frontend|component|layout|page|screen|view|form|dashboard|widget" > /dev/null 2>&1
HAS_UI=$?
UI_SPEC_FILE=$(ls "${PHASE_DIR}"/*-UI-SPEC.md 2>/dev/null | head -1)
```

检查 UI phase workflow 是否启用：

```bash
UI_PHASE_CFG=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" config-get workflow.ui_phase 2>/dev/null || echo "true")
```

**如果 `HAS_UI` 为 0（发现前端指示）且 `UI_SPEC_FILE` 为空（无 UI-SPEC）且 `UI_PHASE_CFG` 不为 `false`：**

显示：

```
Phase ${PHASE_NUM}：检测到前端 phase——生成 UI 设计合约...
```

```
Skill(skill="gsd:ui-phase", args="${PHASE_NUM}")
```

验证 UI-SPEC 已创建：

```bash
UI_SPEC_FILE=$(ls "${PHASE_DIR}"/*-UI-SPEC.md 2>/dev/null | head -1)
```

**如果 `UI_SPEC_FILE` 在 ui-phase 后仍为空：** 显示警告 `Phase ${PHASE_NUM}：UI-SPEC 生成未产生输出——在无设计合约的情况下继续。` 并继续到 3b。

**如果 `HAS_UI` 为 1（无前端指示）或 `UI_SPEC_FILE` 不为空（UI-SPEC 已存在）或 `UI_PHASE_CFG` 为 `false`：** 静默跳过到 3b。

**3b. 规划**

```
Skill(skill="gsd:plan-phase", args="${PHASE_NUM}")
```

验证规划产生了输出——重新运行 `init phase-op` 并检查 `has_plans`。如果为 false → 转到 handle_blocker："规划 phase ${PHASE_NUM} 未产生任何计划。"

**3c. 执行**

```
Skill(skill="gsd:execute-phase", args="${PHASE_NUM} --no-transition")
```

**3d. 执行后路由**

execute-phase 返回后，读取验证结果：

```bash
VERIFY_STATUS=$(grep "^status:" "${PHASE_DIR}"/*-VERIFICATION.md 2>/dev/null | head -1 | cut -d: -f2 | tr -d ' ')
```

其中 `PHASE_DIR` 来自步骤 3a 中已调用的 `init phase-op`。如果变量不在作用域内，重新获取：

```bash
PHASE_STATE=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init phase-op ${PHASE_NUM})
```

从 JSON 解析 `phase_dir`。

**如果 VERIFY_STATUS 为空**（无 VERIFICATION.md 或无状态字段）：

转到 handle_blocker："执行 phase ${PHASE_NUM} 未产生验证结果。"

**如果 `passed`：**

显示：
```
Phase ${PHASE_NUM} ✅ ${PHASE_NAME}——验证通过
```

继续到迭代步骤。

**如果 `human_needed`：**

从 VERIFICATION.md 读取 human_verification 部分以获取需要手动测试的项数和项目。

展示这些项，然后通过 AskUserQuestion 询问用户：
- **question：** "Phase ${PHASE_NUM} 有需要手动验证的项。现在验证还是继续下一个 phase？"
- **options：** "现在验证" / "跳过验证继续"

选择 **"现在验证"**：展示 VERIFICATION.md 的 human_verification 部分中的具体项。用户审查后询问：
- **question：** "验证结果？"
- **options：** "全部通过——继续" / "发现问题"

选择"全部通过——继续"：显示 `Phase ${PHASE_NUM} ✅ 人工验证通过` 并继续到迭代步骤。

选择"发现问题"：转到 handle_blocker，以用户报告的问题作为描述。

选择 **"跳过验证继续"**：显示 `Phase ${PHASE_NUM} ⏭ 人工验证已延期` 并继续到迭代步骤。

**如果 `gaps_found`：**

从 VERIFICATION.md 读取差距摘要（评分和缺失项）。显示：
```
⚠ Phase ${PHASE_NUM}：${PHASE_NAME}——发现差距
评分：{N}/{M} 必须项已验证
```

通过 AskUserQuestion 询问用户：
- **question：** "Phase ${PHASE_NUM} 发现差距。如何继续？"
- **options：** "运行差距关闭" / "不修复继续" / "停止自主模式"

选择 **"运行差距关闭"**：执行差距关闭循环（限制：1 次尝试）：

```
Skill(skill="gsd:plan-phase", args="${PHASE_NUM} --gaps")
```

验证差距计划已创建——重新运行 `init phase-op ${PHASE_NUM}` 并检查 `has_plans`。如果无新差距计划 → 转到 handle_blocker："Phase ${PHASE_NUM} 的差距关闭规划未产生计划。"

重新执行：
```
Skill(skill="gsd:execute-phase", args="${PHASE_NUM} --no-transition")
```

重新读取验证状态：
```bash
VERIFY_STATUS=$(grep "^status:" "${PHASE_DIR}"/*-VERIFICATION.md 2>/dev/null | head -1 | cut -d: -f2 | tr -d ' ')
```

如果 `passed` 或 `human_needed`：正常路由（继续或如上询问用户）。

如果在此重试后仍为 `gaps_found`：显示"差距关闭尝试后差距仍然存在。"并通过 AskUserQuestion 询问：
- **question：** "差距关闭未完全解决问题。如何继续？"
- **options：** "仍然继续" / "停止自主模式"

选择"仍然继续"：继续到迭代步骤。
选择"停止自主模式"：转到 handle_blocker。

这将差距关闭限制为 1 次自动重试，防止无限循环。

选择 **"不修复继续"**：显示 `Phase ${PHASE_NUM} ⏭ 已跳过差距` 并继续到迭代步骤。

选择 **"停止自主模式"**：转到 handle_blocker，描述为"用户停止——phase ${PHASE_NUM} 中仍有差距"。

**3d.5. UI 审查（前端 Phases）**

> 在任何成功执行路由后运行（passed、human_needed 已接受、或 gaps deferred/accepted）——在继续到迭代步骤之前。

检查此 phase 是否有 UI-SPEC（在步骤 3a.5 创建或已存在）：

```bash
UI_SPEC_FILE=$(ls "${PHASE_DIR}"/*-UI-SPEC.md 2>/dev/null | head -1)
```

检查 UI 审查是否启用：

```bash
UI_REVIEW_CFG=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" config-get workflow.ui_review 2>/dev/null || echo "true")
```

**如果 `UI_SPEC_FILE` 不为空且 `UI_REVIEW_CFG` 不为 `false`：**

显示：

```
Phase ${PHASE_NUM}：带 UI-SPEC 的前端 phase——运行 UI 审查审计...
```

```
Skill(skill="gsd:ui-review", args="${PHASE_NUM}")
```

展示审查结果摘要（如生成了 UI-REVIEW.md 则显示评分）。无论评分如何都继续到迭代步骤——UI 审查是建议性的，非阻塞。

**如果 `UI_SPEC_FILE` 为空或 `UI_REVIEW_CFG` 为 `false`：** 静默跳过到迭代步骤。

</step>

<step name="smart_discuss">

## 智能讨论

对当前 phase 运行智能讨论。以批量表形式提出灰色区域答案——用户按区域接受或覆盖。生成与常规 discuss-phase 相同的 CONTEXT.md 输出。

> **注意：** 智能讨论是 `gsd:discuss-phase` skill 的自主优化变体。它生成相同的 CONTEXT.md 输出，但使用批量表提议而非顺序提问。原始 `discuss-phase` skill 保持不变（per CTRL-03）。未来 milestone 可能将其提取为单独的 skill 文件。

**输入：** 来自 execute_phase 的 `PHASE_NUM`。运行 init 获取 phase 路径：

```bash
PHASE_STATE=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init phase-op ${PHASE_NUM})
```

从 JSON 解析：`phase_dir`、`phase_slug`、`padded_phase`、`phase_name`。

---

### 子步骤 1：加载先前上下文

读取项目级和先前 phase 上下文，避免重复询问已决定的问题。

**读取项目文件：**

```bash
cat .planning/PROJECT.md 2>/dev/null || true
cat .planning/REQUIREMENTS.md 2>/dev/null || true
cat .planning/STATE.md 2>/dev/null || true
```

从这些文件提取：
- **PROJECT.md** — 愿景、原则、不可妥协项、用户偏好
- **REQUIREMENTS.md** — 验收标准、约束、必须有 vs 最好有
- **STATE.md** — 当前进度、到目前为止记录的决策

**读取所有先前的 CONTEXT.md 文件：**

```bash
(find .planning/phases -name "*-CONTEXT.md" 2>/dev/null || true) | sort
```

对每个 phase 编号小于当前 phase 的 CONTEXT.md：
- 读取 `<decisions>` 部分——这些是锁定的偏好
- 读取 `<specifics>`——具体参考或"我想要像 X 那样"的时刻
- 注意模式（如"用户始终偏好最小化 UI"、"用户拒绝了详细输出"）

**构建内部 prior_decisions 上下文**（不写入文件）：

```
<prior_decisions>
## 项目级
- [来自 PROJECT.md 的关键原则或约束]
- [来自 REQUIREMENTS.md 的影响此 phase 的需求]

## 来自先前 Phases
### Phase N: [名称]
- [与当前 phase 相关的决策]
- [建立模式的偏好]
</prior_decisions>
```

如果没有先前上下文，则不带上下文继续——对早期 phase 预期如此。

---

### 子步骤 2：侦察代码库

轻量级代码库扫描，用于识别灰色区域和提议。保持在约 5% 上下文以内。

**检查现有代码库映射：**

```bash
ls .planning/codebase/*.md 2>/dev/null || true
```

**如果代码库映射存在：** 读取最相关的（CONVENTIONS.md、STRUCTURE.md、STACK.md，根据 phase 类型）。提取可复用组件、既定模式、集成点。跳到下方构建上下文。

**如果无代码库映射，进行定向 grep：**

从 phase 目标提取关键术语。搜索相关文件：

```bash
grep -rl "{term1}\|{term2}" src/ app/ --include="*.ts" --include="tsx" --include="*.js" --include="*.jsx" 2>/dev/null | head -10 || true
ls src/components/ src/hooks/ src/lib/ src/utils/ 2>/dev/null || true
```

读取 3-5 个最相关的文件以理解现有模式。

**构建内部 codebase_context**（不写入文件）：
- **可复用资产** — 可在本 phase 使用的现有组件、hooks、工具
- **既定模式** — 代码库如何处理状态管理、样式、数据获取
- **集成点** — 新代码连接的位置（路由、导航、providers）

---

### 子步骤 3：分析 Phase 并生成提议

**获取 phase 详情：**

```bash
DETAIL=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap get-phase ${PHASE_NUM})
```

从 JSON 响应提取 `goal`、`requirements`、`success_criteria`。

**基础设施检测——在生成灰色区域之前先检查：**

当以下所有条件为真时，phase 是纯基础设施：
1. 目标关键词匹配："scaffolding"、"plumbing"、"setup"、"configuration"、"migration"、"refactor"、"rename"、"restructure"、"upgrade"、"infrastructure"
2. 且成功标准都是技术性的："file exists"、"test passes"、"config valid"、"command runs"
3. 且未描述用户可见行为（无 "users can"、"displays"、"shows"、"presents"）

**如果是纯基础设施：** 跳过子步骤 4。直接跳到子步骤 5，写入最小化 CONTEXT.md。显示：

```
Phase ${PHASE_NUM}：基础设施 phase——跳过讨论，写入最小化上下文。
```

对 CONTEXT.md 使用这些默认值：
- `<domain>`：来自 ROADMAP 目标的 phase 边界
- `<decisions>`：单个 "### Claude 自行决定" 子部分——"所有实现选择由 Claude 自行决定——纯基础设施 phase"
- `<code_context>`：代码库侦察发现的内容
- `<specifics>`：无具体需求——基础设施 phase
- `<deferred>`：无

**如果不是基础设施——生成灰色区域提议：**

从 phase 目标确定领域类型：
- 用户**看到**的东西 → 视觉：布局、交互、状态、密度
- 用户**调用**的东西 → 接口：合约、响应、错误、认证
- 用户**运行**的东西 → 执行：调用、输出、行为模式、标志
- 用户**读取**的东西 → 内容：结构、语气、深度、流程
- 正在**组织**的东西 → 组织：标准、分组、异常、命名

检查 prior_decisions——跳过已在先前 phases 中决定的灰色区域。

生成 **3-4 个灰色区域**，每个约 **4 个问题**。对每个问题：
- **预选推荐答案** 基于：先前决策（一致性）、代码库模式（复用）、领域约定（标准方法）、ROADMAP 成功标准
- 每个问题生成 **1-2 个替代方案**
- 附带先前决策上下文**注释**（"你在 Phase N 决定了 X"）和代码上下文（"组件 Y 存在 Z 变体"）

---

### 子步骤 4：逐区域展示提议

**逐一**展示灰色区域。对每个区域（M/N）：

展示表格：

```
### 灰色区域 {M}/{N}：{区域名称}

| # | 问题 | ✅ 推荐 | 替代方案 |
|---|------|---------|---------|
| 1 | {question} | {answer} — {rationale} | {alt1}; {alt2} |
| 2 | {question} | {answer} — {rationale} | {alt1} |
| 3 | {question} | {answer} — {rationale} | {alt1}; {alt2} |
| 4 | {question} | {answer} — {rationale} | {alt1} |
```

然后通过 **AskUserQuestion** 提示用户：
- **header：** "区域 {M}/{N}"
- **question：** "接受 {区域名称} 的这些答案？"
- **options：** 动态构建——始终先有"全部接受"，然后是"修改 Q1"到"修改 QN"（最多 4 个），最后是"深入讨论"。最多 6 个显式选项（AskUserQuestion 自动添加"Other"）。

**选择"全部接受"：** 记录此区域的所有推荐答案。移动到下一个区域。

**选择"修改 QN"：** 使用 AskUserQuestion 提供该具体问题的替代方案：
- **header：** "{区域名称}"
- **question：** "Q{N}：{问题文本}"
- **options：** 列出 1-2 个替代方案加上"你决定"（映射到 Claude 自行决定）

记录用户的选择。重新展示更新后的表格反映变更。重新展示完整的接受提示，以便用户可以进行额外更改或接受。

**选择"深入讨论"：** 为此区域切换到交互模式——使用 AskUserQuestion 逐一提问，每个问题 2-3 个具体选项加上"你决定"。4 个问题后提示：
- **header：** "{区域名称}"
- **question：** "更多关于{区域名称}的问题，还是移动到下一个？"
- **options：** "更多问题" / "下一个区域"

如果选择"更多问题"，再问 4 个。如果选择"下一个区域"，展示此区域捕获的答案的最终摘要表并继续。

**选择"Other"（自由文本）：** 解释为具体变更请求或一般反馈。纳入该区域的决策，重新展示更新后的表格，重新展示接受提示。

**范围蔓延处理：** 如果用户提到超出 phase 域的内容：

```
"{功能}听起来像是一个新能力——它应该有自己独立的 phase。
我会将其记录为延期想法。

回到{当前区域}：{回到当前问题}"
```

在内部跟踪延期想法以包含在 CONTEXT.md 中。

---

### 子步骤 5：写入 CONTEXT.md

所有区域解决后（或基础设施跳过），写入 CONTEXT.md 文件。

**文件路径：** `${phase_dir}/${padded_phase}-CONTEXT.md`

使用**精确**此结构（与 discuss-phase 输出相同）：

```markdown
# Phase {PHASE_NUM}: {Phase 名称} - 上下文

**收集日期：** {date}
**状态：** 准备规划

<domain>
## Phase 边界

{来自分析的领域边界声明——此 phase 交付什么}

</domain>

<decisions>
## 实现决策

### {区域 1 名称}
- {接受/选择的 Q1 答案}
- {接受/选择的 Q2 答案}
- {接受/选择的 Q3 答案}
- {接受/选择的 Q4 答案}

### {区域 2 名称}
- {接受/选择的 Q1 答案}
- {接受/选择的 Q2 答案}
...

### Claude 自行决定
{收集到的任何"你决定"的答案——注意 Claude 在此有灵活性}

</decisions>

<code_context>
## 现有代码洞察

### 可复用资产
- {来自代码库侦察——组件、hooks、工具}

### 既定模式
- {来自代码库侦察——状态管理、样式、数据获取}

### 集成点
- {来自代码库侦察——新代码连接的位置}

</code_context>

<specifics>
## 具体想法

{讨论中的任何具体参考或"我想要像 X 那样"}
{如果没有："无具体需求——接受标准方法"}

</specifics>

<deferred>
## 延期想法

{提出但超出此 phase 范围的想法}
{如果没有："无——讨论保持在 phase 范围内"}

</deferred>
```

写入文件。

**提交：**

```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs(${PADDED_PHASE}): 智能讨论上下文" --files "${phase_dir}/${padded_phase}-CONTEXT.md"
```

显示确认：

```
已创建：{path}
捕获的决策：{count} 项，跨 {area_count} 个区域
```

</step>

<step name="iterate">

## 4. 迭代

每个 phase 完成后，重新读取 ROADMAP.md 以捕获执行期间插入的 phases（如 5.1 的小数 phases）：

```bash
ROADMAP=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap analyze)
```

使用与 discover_phases 相同的逻辑重新过滤未完成的 phases：
- 保留 `disk_status !== "complete"` 或 `roadmap_complete === false` 的 phases
- 如果最初提供了 `--from N` 则应用过滤器
- 按编号升序排列

重新读取 STATE.md：

```bash
cat .planning/STATE.md
```

检查 Blockers/Concerns 部分中的阻塞项。如果发现阻塞项，转到 handle_blocker 并附带阻塞描述。

如果有未完成的 phases：继续到下一个 phase，循环回到 execute_phase。

如果所有 phases 已完成，继续到生命周期步骤。

</step>

<step name="lifecycle">

## 5. 生命周期

所有 phases 完成后，运行 milestone 生命周期序列：audit → complete → cleanup。

展示生命周期转换 banner：

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GSD ► 自主模式 ▸ 生命周期
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

 所有 phases 已完成 → 开始生命周期：audit → complete → cleanup
 Milestone: {milestone_version} — {milestone_name}
```

**5a. 审计**

```
Skill(skill="gsd:audit-milestone")
```

审计完成后，检测结果：

```bash
AUDIT_FILE=".planning/v${milestone_version}-MILESTONE-AUDIT.md"
AUDIT_STATUS=$(grep "^status:" "${AUDIT_FILE}" 2>/dev/null | head -1 | cut -d: -f2 | tr -d ' ')
```

**如果 AUDIT_STATUS 为空**（无审计文件或无状态字段）：

转到 handle_blocker："审计未产生结果——审计文件缺失或格式错误。"

**如果 `passed`：**

显示：
```
审计 ✅ 通过——继续完成 milestone
```

继续到 5b（无用户暂停——per CTRL-01）。

**如果 `gaps_found`：**

从审计文件读取差距摘要。显示：
```
⚠ 审计：发现差距
```

通过 AskUserQuestion 询问用户：
- **question：** "Milestone 审计发现差距。如何继续？"
- **options：** "仍然继续——接受差距" / "停止——手动修复差距"

选择 **"仍然继续"**：显示 `审计 ⏭ 已接受差距——继续完成 milestone` 并继续到 5b。

选择 **"停止"**：转到 handle_blocker，描述为"用户停止——审计差距仍然存在。运行 /gsd:audit-milestone 查看，准备好时运行 /gsd:complete-milestone。"

**如果 `tech_debt`：**

从审计文件读取技术债务摘要。显示：
```
⚠ 审计：已识别技术债务
```

展示摘要，然后通过 AskUserQuestion 询问用户：
- **question：** "Milestone 审计发现技术债务。如何继续？"
- **options：** "带着技术债务继续" / "停止——先处理债务"

选择 **"带着技术债务继续"**：显示 `审计 ⏭ 技术债务已确认——继续完成 milestone` 并继续到 5b。

选择 **"停止"**：转到 handle_blocker，描述为"用户停止——需要处理技术债务。运行 /gsd:audit-milestone 查看详情。"

**5b. 完成 Milestone**

```
Skill(skill="gsd:complete-milestone", args="${milestone_version}")
```

complete-milestone 返回后，验证它产生了输出：

```bash
ls .planning/milestones/v${milestone_version}-ROADMAP.md 2>/dev/null || true
```

如果归档文件不存在，转到 handle_blocker："完成 milestone 未产生预期的归档文件。"

**5c. 清理**

```
Skill(skill="gsd:cleanup")
```

清理会显示自己的 dry-run 并在内部询问用户批准——这是可接受的暂停（per CTRL-01），因为这是关于文件删除的明确决策。

**5d. 最终完成**

展示最终完成 banner：

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GSD ► 自主模式 ▸ 完成 🎉
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

 Milestone: {milestone_version} — {milestone_name}
 状态：完成 ✅
 生命周期：audit ✅ → complete ✅ → cleanup ✅

 发布吧！🚀
```

</step>

<step name="handle_blocker">

## 6. 处理阻塞项

当任何 phase 操作失败或检测到阻塞项时，通过 AskUserQuestion 提供 3 个选项：

**提示：** "Phase {N}（{名称}）遇到问题：{description}"

**选项：**
1. **"修复并重试"** — 重新运行此 phase 的失败步骤（discuss、plan 或 execute）
2. **"跳过此 phase"** — 将 phase 标记为跳过，继续下一个未完成的 phase
3. **"停止自主模式"** — 展示到目前为止的进度摘要并干净退出

**选择"修复并重试"：** 循环回到 execute_phase 中的失败步骤。如果同一步骤在重试后再次失败，重新展示这些选项。

**选择"跳过此 phase"：** 记录 `Phase {N} ⏭ {名称}——用户跳过` 并继续到迭代。

**选择"停止自主模式"**：展示进度摘要：

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GSD ► 自主模式 ▸ 已停止
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

 已完成：{已完成 phases 列表}
 已跳过：{已跳过 phases 列表}
 剩余：{剩余 phases 列表}

 恢复：/gsd:autonomous --from {next_phase}
```

</step>

</process>

<success_criteria>
- [ ] 按顺序执行所有未完成的 phases（每个 phase：smart discuss → ui-phase → plan → execute → ui-review）
- [ ] 智能讨论以表形式提议灰色区域答案，用户按区域接受或覆盖
- [ ] phases 之间展示进度 banner
- [ ] 使用 --no-transition 调用 execute-phase（自主模式管理转换）
- [ ] 执行后验证读取 VERIFICATION.md 并根据状态路由
- [ ] 验证通过 → 自动继续到下一个 phase
- [ ] 需要人工验证 → 提示用户验证或跳过
- [ ] 发现差距 → 向用户提供差距关闭、继续或停止选项
- [ ] 差距关闭限制为 1 次重试（防止无限循环）
- [ ] plan-phase 和 execute-phase 失败路由到 handle_blocker
- [ ] 每个 phase 后重新读取 ROADMAP.md（捕获插入的 phases）
- [ ] 每个 phase 前检查 STATE.md 的阻塞项
- [ ] 通过用户选择处理阻塞项（重试/跳过/停止）
- [ ] 展示最终完成或停止摘要
- [ ] 所有 phases 完成后调用 lifecycle 步骤（非手动建议）
- [ ] 审计前展示生命周期转换 banner
- [ ] 通过 Skill(skill="gsd:audit-milestone") 调用审计
- [ ] 审计结果路由：passed → 自动继续，gaps_found → 用户决定，tech_debt → 用户决定
- [ ] 审计技术性失败（无文件/无状态）路由到 handle_blocker
- [ ] 通过 Skill() 调用 complete-milestone 并附带 ${milestone_version} 参数
- [ ] 通过 Skill() 调用 cleanup——内部确认可接受（CTRL-01）
- [ ] 生命周期后展示最终完成 banner
- [ ] 进度条使用 phase 编号 / milestone 总 phase 数（非未完成中的位置）
- [ ] 智能讨论记录与 discuss-phase 的关系并附 CTRL-03 注释
- [ ] 前端 phases 在规划前生成 UI-SPEC（步骤 3a.5），如果尚未存在
- [ ] 前端 phases 在成功执行后进行 UI 审查审计（步骤 3d.5），如果 UI-SPEC 存在
- [ ] UI phase 和 UI 审查尊重 workflow.ui_phase 和 workflow.ui_review 配置开关
- [ ] UI 审计是建议性的（非阻塞）——无论评分如何都继续到迭代
</success_criteria>
