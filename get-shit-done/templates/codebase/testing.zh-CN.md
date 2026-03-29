# 测试模式模板

用于 `.planning/codebase/TESTING.md` 的模板 — 捕获测试框架和模式。

**目的：** 记录测试的编写和运行方式。添加匹配现有模式的测试的指南。

---

## 文件模板

```markdown
# 测试模式

**分析日期：** [YYYY-MM-DD]

## 测试框架

**运行器：**
- [框架：例如 "Jest 29.x"、"Vitest 1.x"]
- [配置：例如 "项目根目录的 jest.config.js"]

**断言库：**
- [库：例如 "内置 expect"、"chai"]
- [匹配器：例如 "toBe、toEqual、toThrow"]

**运行命令：**
```bash
[例如 "npm test" 或 "npm run test"]              # 运行所有测试
[例如 "npm test -- --watch"]                     # 监视模式
[例如 "npm test -- path/to/file.test.ts"]       # 单个文件
[例如 "npm run test:coverage"]                   # 覆盖率报告
```

## 测试文件组织

**位置：**
- [模式：例如 "源文件旁的 *.test.ts"]
- [替代：例如 "__tests__/ 目录" 或 "独立的 tests/ 树"]

**命名：**
- [单元测试：例如 "module-name.test.ts"]
- [集成测试：例如 "feature-name.integration.test.ts"]
- [E2E：例如 "user-flow.e2e.test.ts"]

**结构：**
```
[显示实际目录模式]
```

## 测试结构

**套件组织：**
```typescript
[显示实际使用的模式]
```

**模式：**
- [设置：例如 "用 beforeEach 共享设置，避免 beforeAll"]
- [清理：例如 "用 afterEach 清理，恢复 mocks"]
- [结构：例如 "arrange/act/assert 模式必需"]

## Mocking

**框架：**
- [工具：例如 "Jest 内置 mocking"、"Vitest vi"、"Sinon"]
- [导入 mocking：例如 "文件顶部的 vi.mock()"]

**模式：**
```typescript
[显示实际的 mocking 模式]
```

**要 Mock 的内容：**
- [例如 "外部 API、文件系统、数据库"]
- [例如 "时间/日期（使用 vi.useFakeTimers）"]
- [例如 "网络调用（使用 mock fetch）"]

**不要 Mock 的内容：**
- [例如 "纯函数、工具"]
- [例如 "内部业务逻辑"]

## Fixtures 和 Factories

**测试数据：**
```typescript
[显示创建测试数据的模式]
```

**位置：**
- [例如 "共享 fixtures 在 tests/fixtures/"]
- [例如 "factory 函数在测试文件或 tests/factories/"]

## 覆盖率

**要求：**
- [目标：例如 "80% 行覆盖率"、"无特定目标"]
- [强制：例如 "CI 阻挡 <80%"、"覆盖率仅供参考"]

**配置：**
- [工具：例如 "通过 --coverage 标志的内置覆盖率"]
- [排除：例如 "排除 *.test.ts、配置文件"]

**查看覆盖率：**
```bash
[例如 "npm run test:coverage"]
[例如 "open coverage/index.html"]
```

## 测试类型

**单元测试：**
- [范围：例如 "隔离测试单个函数/类"]
- [Mocking：例如 "mock 所有外部依赖"]
- [速度：例如 "每个测试必须 <1s"]

**集成测试：**
- [范围：例如 "测试多个模块一起"]
- [Mocking：例如 "mock 外部服务，使用真实内部模块"]
- [设置：例如 "使用测试数据库、seed 数据"]

**E2E 测试：**
- [框架：例如 "Playwright 用于 E2E"]
- [范围：例如 "测试完整用户流程"]
- [位置：例如 "e2e/ 目录与单元测试分开"]

## 常见模式

**异步测试：**
```typescript
[显示模式]
```

**错误测试：**
```typescript
[显示模式]
```

**快照测试：**
- [用法：例如 "仅用于 React 组件" 或 "不使用"]
- [位置：例如 "__snapshots__/ 目录"]

---
*测试分析：[date]*
*测试模式变更时更新*
```

<guidelines>
**TESTING.md 中包含什么：**
- 测试框架和运行器配置
- 测试文件位置和命名模式
- 测试结构（describe/it、beforeEach 模式）
- Mocking 方法和示例
- Fixture/factory 模式
- 覆盖率要求
- 如何运行测试（命令）
- 实际代码中的常见测试模式

**不包含：**
- 具体测试用例（推迟到实际测试文件）
- 技术选择（那是 STACK.md）
- CI/CD 设置（那是部署文档）

**填充此模板时：**
- 检查 package.json 的测试脚本
- 查找测试配置文件（jest.config.js、vitest.config.ts）
- 读取 3-5 个现有测试文件以识别模式
- 查找测试工具在 tests/ 或 test-utils/ 中
- 检查覆盖率配置
- 记录实际使用的模式，而非理想模式

**在 phase planning 时有用：**
- 添加新功能（编写匹配的测试）
- 重构（维护测试模式）
- 修复 bug（添加回归测试）
- 理解验证方法
- 设置测试基础设施

**分析方法：**
- 检查 package.json 的测试框架和脚本
- 读取测试配置文件获取覆盖率、设置
- 检查测试文件组织（同位置 vs 分开）
- 审查 5 个测试文件的模式（mocking、结构、断言）
- 查找测试工具、fixtures、factories
- 注意任何测试类型（单元、集成、e2e）
- 记录运行测试的命令
</guidelines>
