<purpose>
基于已完成 phase 的 SUMMARY.md、CONTEXT.md 和实现代码，生成单元测试和 E2E 测试。将每个变更文件分类为 TDD（单元）、E2E（浏览器）或 Skip 类别，展示测试计划供用户批准，然后按照 RED-GREEN 约定生成测试。

用户目前在每个 phase 完成后手动编写 `/gsd:quick` prompt 来生成测试。此 workflow 通过适当的分类、质量门控和差距报告来标准化该流程。
</purpose>

<required_reading>
在开始之前，读取调用 prompt 的 execution_context 中引用的所有文件。
</required_reading>

<process>

<step name="parse_arguments">
解析 `$ARGUMENTS`：
- Phase 编号（整数、小数或字母后缀）→ 存储为 `$PHASE_ARG`
- Phase 编号后的剩余文本 → 存储为 `$EXTRA_INSTRUCTIONS`（可选）

示例：`/gsd:add-tests 12 focus on edge cases` → `$PHASE_ARG=12`，`$EXTRA_INSTRUCTIONS="focus on edge cases"`

如果未提供 phase 参数：

```
ERROR: 需要 phase 编号
用法: /gsd:add-tests <phase> [附加说明]
示例: /gsd:add-tests 12
示例: /gsd:add-tests 12 focus on edge cases in the pricing module
```

退出。
</step>

<step name="init_context">
加载 phase 操作上下文：

```bash
INIT=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" init phase-op "${PHASE_ARG}")
if [[ "$INIT" == @file:* ]]; then INIT=$(cat "${INIT#@file:}"); fi
```

从 init JSON 中提取：`phase_dir`、`phase_number`、`phase_name`。

验证 phase 目录存在。如果不存在：
```
ERROR: 未找到 phase ${PHASE_ARG} 的目录
请确保 phase 存在于 .planning/phases/ 中
```
退出。

按优先级读取 phase 产物：
1. `${phase_dir}/*-SUMMARY.md` — 实现了什么，变更了哪些文件
2. `${phase_dir}/CONTEXT.md` — 验收标准、决策
3. `${phase_dir}/*-VERIFICATION.md` — 用户验证过的场景（如果已做 UAT）

如果不存在 SUMMARY.md：
```
ERROR: 未找到 phase ${PHASE_ARG} 的 SUMMARY.md
此命令作用于已完成的 phase。请先运行 /gsd:execute-phase。
```
退出。

展示 banner：
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GSD ► 添加测试 — Phase ${phase_number}: ${phase_name}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```
</step>

<step name="analyze_implementation">
从 SUMMARY.md 中提取该 phase 修改的文件列表（"Files Changed" 或等效部分）。

对每个文件，分为以下三类之一：

| 类别 | 标准 | 测试类型 |
|------|------|----------|
| **TDD** | 纯函数，可编写 `expect(fn(input)).toBe(output)` | 单元测试 |
| **E2E** | 可通过浏览器自动化验证的 UI 行为 | Playwright/E2E 测试 |
| **Skip** | 无法有效测试或已被覆盖 | 无 |

**TDD 分类 — 适用于：**
- 业务逻辑：计算、定价、税务规则、验证
- 数据转换：映射、过滤、聚合、格式化
- 解析器：CSV、JSON、XML、自定义格式解析
- 验证器：输入验证、schema 验证、业务规则
- 状态机：状态转换、workflow 步骤
- 工具函数：字符串操作、日期处理、数字格式化

**E2E 分类 — 适用于：**
- 键盘快捷键：键绑定、修饰键、和弦序列
- 导航：页面转换、路由、面包屑、前进/后退
- 表单交互：提交、验证错误、字段焦点、自动补全
- 选择：行选择、多选、Shift 点击范围
- 拖放：重新排序、容器间移动
- 模态对话框：打开、关闭、确认、取消
- 数据网格：排序、过滤、行内编辑、列宽调整

**Skip 分类 — 适用于：**
- UI 布局/样式：CSS 类、视觉外观、响应式断点
- 配置：配置文件、环境变量、feature flags
- 粘合代码：依赖注入设置、中间件注册、路由表
- 迁移：数据库迁移、schema 变更
- 简单 CRUD：无业务逻辑的基本增删改查
- 类型定义：无逻辑的 records、DTOs、interfaces

读取每个文件以验证分类。不要仅基于文件名分类。
</step>

<step name="present_classification">
在继续之前，向用户展示分类以确认：

```
AskUserQuestion(
  header: "测试分类",
  question: |
    ## 已分类的测试文件

    ### TDD（单元测试）— {N} 个文件
    {文件列表及简要原因}

    ### E2E（浏览器测试）— {M} 个文件
    {文件列表及简要原因}

    ### 跳过 — {K} 个文件
    {文件列表及简要原因}

    {如果有 $EXTRA_INSTRUCTIONS："附加说明：${EXTRA_INSTRUCTIONS}"}

    如何继续？
  options:
    - "批准并生成测试计划"
    - "调整分类（我会指定变更）"
    - "取消"
)
```

如果用户选择"调整分类"：应用变更并重新展示。
如果用户选择"取消"：优雅退出。
</step>

<step name="discover_test_structure">
在生成测试计划之前，发现项目现有的测试结构：

```bash
# 查找现有测试目录
find . -type d -name "*test*" -o -name "*spec*" -o -name "*__tests__*" 2>/dev/null | head -20
# 查找现有测试文件以匹配命名约定
find . -type f \( -name "*.test.*" -o -name "*.spec.*" -o -name "*Tests.fs" -o -name "*Test.fs" \) 2>/dev/null | head -20
# 检查测试运行器
ls package.json *.sln 2>/dev/null || true
```

识别：
- 测试目录结构（单元测试位置、E2E 测试位置）
- 命名约定（`.test.ts`、`.spec.ts`、`*Tests.fs` 等）
- 测试运行器命令（如何执行单元测试、如何执行 E2E 测试）
- 测试框架（xUnit、NUnit、Jest、Playwright 等）

如果测试结构不明确，询问用户：
```
AskUserQuestion(
  header: "测试结构",
  question: "发现多个测试位置。应在哪里创建测试？",
  options: [列出发现的位置]
)
```
</step>

<step name="generate_test_plan">
为每个已批准的文件创建详细测试计划。

**对于 TDD 文件**，按照 RED-GREEN-REFACTOR 规划测试：
1. 识别文件中可测试的函数/方法
2. 对每个函数：列出输入场景、预期输出、边界情况
3. 注意：由于代码已存在，测试可能立即通过——这没问题，但要验证它们测试的是正确的行为

**对于 E2E 文件**，按照 RED-GREEN 门控规划测试：
1. 从 CONTEXT.md/VERIFICATION.md 中识别用户场景
2. 对每个场景：描述用户操作、预期结果、断言
3. 注意：RED 门控意味着确认如果功能损坏测试会失败

展示完整测试计划：

```
AskUserQuestion(
  header: "测试计划",
  question: |
    ## 测试生成计划

    ### 单元测试（{N} 个测试，覆盖 {M} 个文件）
    {每个文件：测试文件路径、测试用例列表}

    ### E2E 测试（{P} 个测试，覆盖 {Q} 个文件）
    {每个文件：测试文件路径、测试场景列表}

    ### 测试命令
    - 单元：{发现的测试命令}
    - E2E：{发现的 e2e 命令}

    准备生成？
  options:
    - "全部生成"
    - "选择性生成（我会指定）"
    - "调整计划"
)
```

如果选择"选择性生成"：询问用户要包含哪些测试。
如果选择"调整计划"：应用变更并重新展示。
</step>

<step name="execute_tdd_generation">
对每个已批准的 TDD 测试：

1. **创建测试文件**，遵循发现的项目约定（目录、命名、导入）

2. **编写测试**，使用清晰的 arrange/act/assert 结构：
   ```
   // Arrange — 设置输入和预期输出
   // Act — 调用被测函数
   // Assert — 验证输出符合预期
   ```

3. **运行测试**：
   ```bash
   {发现的测试命令}
   ```

4. **评估结果：**
   - **测试通过**：好——实现满足测试。验证测试检查的是有意义的行为（不仅仅是编译通过）。
   - **测试因断言错误失败**：这可能是测试发现的真实 bug。标记它：
     ```
     ⚠️ 发现潜在 bug：{测试名称}
     预期：{expected}
     实际：{actual}
     文件：{实现文件}
     ```
     不要修复实现——这是测试生成命令，不是修复命令。记录发现。
   - **测试因错误失败（导入、语法等）**：这是测试错误。修复测试并重新运行。
</step>

<step name="execute_e2e_generation">
对每个已批准的 E2E 测试：

1. **检查是否已有覆盖相同场景的测试**：
   ```bash
   grep -r "{场景关键词}" {e2e 测试目录} 2>/dev/null || true
   ```
   如果找到，扩展而非重复。

2. **创建测试文件**，针对 CONTEXT.md/VERIFICATION.md 中的用户场景

3. **运行 E2E 测试**：
   ```bash
   {发现的 e2e 命令}
   ```

4. **评估结果：**
   - **GREEN（通过）**：记录成功
   - **RED（失败）**：判断是测试问题还是真实的应用 bug。标记 bug：
     ```
     ⚠️ E2E 失败：{测试名称}
     场景：{描述}
     错误：{错误消息}
     ```
   - **无法运行**：报告阻塞。不要标记为已完成。
     ```
     🛑 E2E 阻塞：{测试无法运行的原因}
     ```

**不跳过规则：** 如果 E2E 测试无法执行（缺少依赖、环境问题），报告阻塞并将测试标记为未完成。不要在未实际运行测试的情况下标记成功。
</step>

<step name="summary_and_commit">
创建测试覆盖报告并展示给用户：

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 GSD ► 测试生成完成
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## 结果

| 类别 | 已生成 | 通过 | 失败 | 阻塞 |
|------|--------|------|------|------|
| 单元 | {N}    | {n1} | {n2} | {n3} |
| E2E  | {M}    | {m1} | {m2} | {m3} |

## 已创建/修改的文件
{测试文件路径列表}

## 覆盖差距
{无法测试的区域及原因}

## 发现的 Bug
{指示实现 bug 的断言失败}
```

在项目状态中记录测试生成：
```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" state-snapshot
```

如果有通过的测试需要提交：

```bash
git add {测试文件}
git commit -m "test(phase-${phase_number}): 通过 add-tests 命令添加单元和 E2E 测试"
```

展示下一步：

```
---

## ▶ 下一步

{如果发现 bug：}
**修复发现的 bug：** `/gsd:quick 修复 phase ${phase_number} 中发现的 {N} 个测试失败`

{如果有被阻塞的测试：}
**解决测试阻塞：** {需要做什么的描述}

{否则：}
**所有测试通过！** Phase ${phase_number} 已完全测试。

---

**也可用：**
- `/gsd:add-tests {next_phase}` — 测试另一个 phase
- `/gsd:verify-work {phase_number}` — 运行 UAT 验证

---
```
</step>

</process>

<success_criteria>
- [ ] 已加载 phase 产物（SUMMARY.md、CONTEXT.md，可选 VERIFICATION.md）
- [ ] 所有变更文件已分类为 TDD/E2E/Skip 类别
- [ ] 分类已展示给用户并获得批准
- [ ] 已发现项目测试结构（目录、约定、运行器）
- [ ] 测试计划已展示给用户并获得批准
- [ ] TDD 测试已生成，包含 arrange/act/assert 结构
- [ ] E2E 测试已生成，针对用户场景
- [ ] 所有测试已执行——未测试的测试未标记为通过
- [ ] 测试发现的 bug 已标记（未修复）
- [ ] 测试文件已用正确的消息提交
- [ ] 覆盖差距已记录
- [ ] 已向用户展示下一步操作
</success_criteria>
