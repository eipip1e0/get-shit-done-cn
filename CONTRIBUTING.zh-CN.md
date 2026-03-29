# 为 GSD 做贡献

## 快速开始

```bash
# 克隆仓库
git clone https://github.com/gsd-build/get-shit-done.git
cd get-shit-done

# 安装依赖
npm install

# 运行测试
npm test
```

## Pull Request 指南

- **每个 PR 只做一件事** — bug 修复、新功能和重构应分开提交 PR
- **不要顺手格式化** — 不要重新格式化与你的改动无关的代码
- **关联 issue** — 在 PR 正文中使用 `Fixes #123` 或 `Closes #123` 以自动关闭 issue
- **CI 必须通过** — 所有矩阵任务（Ubuntu、macOS、Windows × Node 22、24）都必须为绿色

## 测试标准

所有测试使用 Node.js 内置测试运行器（`node:test`）和断言库（`node:assert`）。**不要使用 Jest、Mocha、Chai 或任何外部测试框架。**

### 必需的导入

```javascript
const { describe, it, test, beforeEach, afterEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
```

### 设置和清理：使用 Hook，而非 try/finally

**始终使用 `beforeEach`/`afterEach` 进行设置和清理。** 不要使用 `try/finally` 块进行测试清理 —— 它们冗长、容易出错，且可能掩盖测试失败。

```javascript
// 好的做法 —— hook 处理设置/清理
describe('my feature', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = createTempProject();
  });

  afterEach(() => {
    cleanup(tmpDir);
  });

  test('does the thing', () => {
    // 测试主体只关注断言
    assert.strictEqual(result, expected);
  });
});
```

```javascript
// 不好的做法 —— try/finally 冗长且会掩盖失败
test('does the thing', () => {
  const tmpDir = createTempProject();
  try {
    // 测试主体
    assert.strictEqual(result, expected);
  } finally {
    cleanup(tmpDir);
  }
});
```

### 使用集中管理的测试辅助工具

从 `tests/helpers.cjs` 导入辅助工具，而不是内联编写临时目录创建逻辑：

```javascript
const { createTempProject, createTempGitProject, createTempDir, cleanup, runGsdTools } = require('./helpers.cjs');
```

| 辅助工具 | 创建内容 | 使用场景 |
|--------|---------|----------|
| `createTempProject(prefix?)` | 带 `.planning/phases/` 的 tmpDir | 测试需要 planning 结构的 GSD 工具 |
| `createTempGitProject(prefix?)` | 同上 + git init + 初始提交 | 测试依赖 git 的功能 |
| `createTempDir(prefix?)` | 裸临时目录 | 测试不需要 `.planning/` 的功能 |
| `cleanup(tmpDir)` | 递归删除目录 | 始终在 `afterEach` 中使用 |
| `runGsdTools(args, cwd, env?)` | 执行 gsd-tools.cjs | 测试 CLI 命令 |

### 测试结构

```javascript
describe('featureName', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = createTempProject();
    // 此套件特有的其他设置
  });

  afterEach(() => {
    cleanup(tmpDir);
  });

  test('handles normal case', () => {
    // 安排（Arrange）
    // 执行（Act）
    // 断言（Assert）
  });

  test('handles edge case', () => {
    // ...
  });

  describe('sub-feature', () => {
    // 嵌套的 describe 可以有自己的 hook
    beforeEach(() => {
      // 子功能的额外设置
    });

    test('sub-feature works', () => {
      // ...
    });
  });
});
```

### Node.js 版本兼容性

测试必须在以下版本通过：
- **Node 22**（LTS）
- **Node 24**（Current）

需兼容 Node 26。不要使用：
- 已弃用的 API
- Node 22 中不可用的特定版本功能

可以安全使用的：
- `node:test` —— 自 Node 18 起稳定，22+ 功能完整
- `describe`/`it`/`test` —— 全部支持
- `beforeEach`/`afterEach`/`before`/`after` —— 全部支持
- `t.plan()` —— 自 Node 22.2 起可用
- 快照测试 —— 自 Node 22.3 起可用

### 断言

默认使用 `node:assert/strict` 进行严格相等检查：

```javascript
const assert = require('node:assert/strict');

assert.strictEqual(actual, expected);      // ===
assert.deepStrictEqual(actual, expected);  // 深度 ===
assert.ok(value);                          // 真值
assert.throws(() => { ... }, /pattern/);   // 抛出异常
assert.rejects(async () => { ... });       // 异步抛出异常
```

### 运行测试

```bash
# 运行所有测试
npm test

# 运行单个测试文件
node --test tests/core.test.cjs

# 运行并生成覆盖率报告
npm run test:coverage
```

## 代码风格

- **CommonJS**（`.cjs`）— 项目使用 `require()`，不使用 ESM `import`
- **核心不引入外部依赖** — `gsd-tools.cjs` 及所有库文件仅使用 Node.js 内置模块
- **约定式提交** — `feat:`、`fix:`、`docs:`、`refactor:`、`test:`、`ci:`

## 文件结构

```
bin/install.js          — 安装器（多运行时）
get-shit-done/
  bin/lib/              — 核心库模块（.cjs）
  workflows/            — Workflow 定义（.md）
  references/           — 参考文档（.md）
  templates/            — 文件模板
agents/                 — Agent 定义（.md）
commands/gsd/           — Slash command 定义（.md）
tests/                  — 测试文件（.test.cjs）
  helpers.cjs           — 共享测试工具
docs/                   — 用户文档
```

## 安全

- **路径校验** — 对所有用户提供的路径使用 `security.cjs` 中的 `validatePath()`
- **无 shell 注入** — 使用 `execFileSync`（数组参数）而非 `execSync`（字符串插值）
- **GitHub Actions `run:` 块中不要使用 `${{ }}`** — 先绑定到 `env:` 映射
