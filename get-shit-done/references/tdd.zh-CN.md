<overview>
TDD 关乎设计质量，而非覆盖率指标。红-绿-重构循环迫使你在实现前思考行为，产生更清晰的接口和更可测试的代码。

**原则：** 如果你在写 `fn` 之前能将行为描述为 `expect(fn(input)).toBe(output)`，TDD 就能改善结果。

**关键洞察：** TDD 工作本质上比标准 task 更繁重 — 它需要 2-3 个执行周期（RED → GREEN → REFACTOR），每个周期都涉及文件读取、测试运行和可能的调试。TDD 功能需要专属 plan 以确保整个周期都有完整上下文。
</overview>

<when_to_use_tdd>
## TDD 何时能提升质量

**TDD 候选者（创建 TDD plan）：**
- 有明确输入/输出的业务逻辑
- 有请求/响应契约的 API endpoints
- 数据转换、解析、格式化
- 验证规则和约束
- 有可测试行为的算法
- 状态机和 workflow
- 有清晰规格的工具函数

**跳过 TDD（使用带 `type="auto"` tasks 的标准 plan）：**
- UI 布局、样式、视觉组件
- 配置变更
- 连接现有组件的粘合代码
- 一次性脚本和迁移
- 没有业务逻辑的简单 CRUD
- 探索性原型

**启发式方法：** 你能在写 `fn` 之前写出 `expect(fn(input)).toBe(output)` 吗？
→ 能：创建 TDD plan
→ 不能：使用标准 plan，需要时再添加测试
</when_to_use_tdd>

<tdd_plan_structure>
## TDD Plan 结构

每个 TDD plan 通过完整的 RED-GREEN-REFACTOR 周期实现**一个功能**。

```markdown
---
phase: XX-name
plan: NN
type: tdd
---

<objective>
[什么功能和为什么]
目的：[TDD 对此功能的设计优势]
输出：[可运行、已测试的功能]
</objective>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@relevant/source/files.ts
</context>

<feature>
  <name>[功能名称]</name>
  <files>[源文件, 测试文件]</files>
  <behavior>
    [以可测试术语描述的预期行为]
    案例：输入 → 预期输出
  </behavior>
  <implementation>[测试通过后如何实现]</implementation>
</feature>

<verification>
[证明功能可用的测试 command]
</verification>

<success_criteria>
- 已编写并提交失败的测试
- 实现通过了测试
- 重构完成（如需要）
- 所有 2-3 次提交都存在
</success_criteria>

<output>
完成后，创建 SUMMARY.md，包含：
- RED：编写了什么测试，为什么失败
- GREEN：什么实现使其通过
- REFACTOR：做了什么清理（如有）
- Commits：产生的提交列表
</output>
```

**每个 TDD plan 一个功能。** 如果功能简单到可以批量处理，那它们也简单到可以跳过 TDD — 使用标准 plan 并在之后添加测试。
</tdd_plan_structure>

<execution_flow>
## 红-绿-重构周期

**RED - 编写失败的测试：**
1. 按照项目惯例创建测试文件
2. 编写描述预期行为的测试（来自 `<behavior>` 元素）
3. 运行测试 — 它必须失败
4. 如果测试通过：功能已存在或测试有误。需要调查。
5. 提交：`test({phase}-{plan}): add failing test for [feature]`

**GREEN - 实现使其通过：**
1. 编写最少的代码使测试通过
2. 不炫技、不优化 — 只是让它工作
3. 运行测试 — 它必须通过
4. 提交：`feat({phase}-{plan}): implement [feature]`

**REFACTOR（如需要）：**
1. 如果存在明显的改进，清理实现
2. 运行测试 — 必须仍然通过
3. 仅在有变更时提交：`refactor({phase}-{plan}): clean up [feature]`

**结果：** 每个 TDD plan 产生 2-3 个原子提交。
</execution_flow>

<test_quality>
## 好测试 vs 坏测试

**测试行为，不测试实现：**
- 好："返回格式化的日期字符串"
- 坏："调用 formatDate 辅助函数并传入正确参数"
- 测试应在重构后仍能存活

**一个测试一个概念：**
- 好：对有效输入、空输入、格式错误输入分别测试
- 坏：单个测试用多个断言检查所有边界情况

**描述性名称：**
- 好："应拒绝空邮箱"、"无效 ID 返回 null"
- 坏："test1"、"处理错误"、"正常工作"

**不包含实现细节：**
- 好：测试公共 API、可观察行为
- 坏：Mock 内部实现、测试私有方法、断言内部状态
</test_quality>

<framework_setup>
## 测试框架设置（如果没有）

当执行 TDD plan 但没有配置测试框架时，将其作为 RED phase 的一部分进行设置：

**1. 检测项目类型：**
```bash
# JavaScript/TypeScript
if [ -f package.json ]; then echo "node"; fi

# Python
if [ -f requirements.txt ] || [ -f pyproject.toml ]; then echo "python"; fi

# Go
if [ -f go.mod ]; then echo "go"; fi

# Rust
if [ -f Cargo.toml ]; then echo "rust"; fi
```

**2. 安装最小框架：**
| 项目 | 框架 | 安装 |
|------|------|------|
| Node.js | Jest | `npm install -D jest @types/jest ts-jest` |
| Node.js (Vite) | Vitest | `npm install -D vitest` |
| Python | pytest | `pip install pytest` |
| Go | testing | 内置 |
| Rust | cargo test | 内置 |

**3. 如需要则创建配置：**
- Jest：`jest.config.js`，使用 ts-jest preset
- Vitest：`vitest.config.ts`，启用 test globals
- pytest：`pytest.ini` 或 `pyproject.toml` 中的 section

**4. 验证设置：**
```bash
# 运行空测试套件 — 应通过且 0 个测试
npm test  # Node
pytest    # Python
go test ./...  # Go
cargo test    # Rust
```

**5. 创建第一个测试文件：**
按照项目惯例确定测试位置：
- `*.test.ts` / `*.spec.ts` 在源文件旁边
- `__tests__/` 目录
- `tests/` 目录在根目录

框架设置是一次性成本，包含在第一个 TDD plan 的 RED phase 中。
</framework_setup>

<error_handling>
## 错误处理

**RED phase 测试没有失败：**
- 功能可能已存在 — 需要调查
- 测试可能有误（没有测试你认为的内容）
- 在继续前修复

**GREEN phase 测试没有通过：**
- 调试实现
- 不要跳到 refactor
- 持续迭代直到通过

**REFACTOR phase 测试失败：**
- 撤销重构
- 提交过早
- 以更小的步骤重构

**不相关的测试失败：**
- 停止并调查
- 可能表示耦合问题
- 在继续前修复
</error_handling>

<commit_pattern>
## TDD Plan 的提交模式

TDD plan 产生 2-3 个原子提交（每个 phase 一个）：

```
test(08-02): add failing test for email validation

- Tests valid email formats accepted
- Tests invalid formats rejected
- Tests empty input handling

feat(08-02): implement email validation

- Regex pattern matches RFC 5322
- Returns boolean for validity
- Handles edge cases (empty, null)

refactor(08-02): extract regex to constant (optional)

- Moved pattern to EMAIL_REGEX constant
- No behavior changes
- Tests still pass
```

**与标准 plan 的对比：**
- 标准 plan：每个 task 1 次提交，每个 plan 2-4 次提交
- TDD plan：单个功能 2-3 次提交

两者遵循相同格式：`{type}({phase}-{plan}): {description}`

**优势：**
- 每次提交可独立回退
- Git bisect 在提交级别工作
- 清晰的历史显示 TDD 纪律
- 与整体提交策略一致
</commit_pattern>

<context_budget>
## 上下文预算

TDD plan 目标为 **约 40% 上下文使用率**（低于标准 plan 的约 50%）。

原因：
- RED phase：编写测试、运行测试、可能调试为什么没有失败
- GREEN phase：实现、运行测试、可能迭代失败
- REFACTOR phase：修改代码、运行测试、验证无回归

每个阶段都涉及读取文件、运行命令、分析输出。来来回回本质上比线性 task 执行更重。

单一功能聚焦确保整个周期的完整质量。
</context_budget>
