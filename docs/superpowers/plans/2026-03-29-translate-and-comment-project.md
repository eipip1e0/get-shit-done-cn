# 项目汉化与代码注释实施方案

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将项目中所有未翻译的 .md 文件创建中文副本（.zh-CN.md），并为所有非测试源代码文件添加详细的中文注释

**Architecture:** 分两大部分——(1) MD 汉化：跳过已有中文翻译的文件，为剩余英文 .md 文件在同目录下创建 .zh-CN.md 副本；(2) 代码注释：为所有 .cjs/.js/.ts 非测试源文件添加行内注释和块注释，解释函数用途、参数含义、关键逻辑

**Tech Stack:** Node.js (.cjs/.js), TypeScript (.ts), Markdown (.md)

---

## 文件范围

### 已有中文翻译（跳过）
- `README.zh-CN.md` ✅ 已存在
- `docs/zh-CN/README.md` ✅ 已存在
- `docs/zh-CN/USER-GUIDE.md` ✅ 已存在
- `docs/zh-CN/references/*.md` (15个文件) ✅ 已存在

### 需要新建中文翻译的 .md 文件（~83 个）

**根目录 (7 个):**
- `CONTRIBUTING.md` → `CONTRIBUTING.zh-CN.md`
- `CHANGELOG.md` → `CHANGELOG.zh-CN.md`
- `SECURITY.md` → `SECURITY.zh-CN.md`
- `.github/pull_request_template.md` → `.github/pull_request_template.zh-CN.md`

**docs/ 英文源文件 (8 个):**
- `docs/AGENTS.md` → `docs/zh-CN/AGENTS.md`
- `docs/ARCHITECTURE.md` → `docs/zh-CN/ARCHITECTURE.md`
- `docs/CLI-TOOLS.md` → `docs/zh-CN/CLI-TOOLS.md`
- `docs/COMMANDS.md` → `docs/zh-CN/COMMANDS.md`
- `docs/CONFIGURATION.md` → `docs/zh-CN/CONFIGURATION.md`
- `docs/FEATURES.md` → `docs/zh-CN/FEATURES.md`
- `docs/context-monitor.md` → `docs/zh-CN/context-monitor.md`
- `docs/workflow-discuss-mode.md` → `docs/zh-CN/workflow-discuss-mode.md`

**agents/ (18 个):** 每个 agent .md → 同目录下 .zh-CN.md

**commands/gsd/ (56 个):** 每个 command .md → 同目录下 .zh-CN.md

### 需要添加注释的源代码文件（47 个）

- `get-shit-done/bin/lib/*.cjs` (18 个核心库文件)
- `get-shit-done/bin/gsd-tools.cjs` (1 个入口文件)
- `sdk/src/*.ts` (19 个 SDK 源文件)
- `hooks/*.js` (5 个钩子文件)
- `bin/install.js`, `scripts/build-hooks.js`, `scripts/run-tests.cjs` (3 个脚本)

---

## 汉化规则

1. **保留原始结构**：标题层级、代码块、链接、表格格式不变
2. **翻译文本内容**：标题、段落、列表项、表格单元格文本翻译为中文
3. **保留代码块内容**：代码块内的代码不翻译（但可以添加中文注释）
4. **保留链接目标**：URL 和锚点不变，链接文本翻译
5. **保留 frontmatter**：YAML frontmatter 中的 key 不翻译，value 根据情况翻译
6. **技术术语保留英文**：如 "phase"、"milestone"、"frontmatter"、"hook" 等项目专用术语保留英文

---

### Task 1: 汉化根目录 .md 文件

**Files:**
- Create: `CONTRIBUTING.zh-CN.md`
- Create: `CHANGELOG.zh-CN.md`
- Create: `SECURITY.zh-CN.md`
- Create: `.github/pull_request_template.zh-CN.md`

- [ ] **Step 1: 汉化 CONTRIBUTING.md → CONTRIBUTING.zh-CN.md**

读取 `CONTRIBUTING.md`，翻译所有文本内容为中文，保留代码块和链接结构，保存为 `CONTRIBUTING.zh-CN.md`。

- [ ] **Step 2: 汉化 CHANGELOG.md → CHANGELOG.zh-CN.md**

读取 `CHANGELOG.md`，翻译所有文本内容为中文，保留版本号和代码引用，保存为 `CHANGELOG.zh-CN.md`。

- [ ] **Step 3: 汉化 SECURITY.md → SECURITY.zh-CN.md**

读取 `SECURITY.md`，翻译所有文本内容为中文，保存为 `SECURITY.zh-CN.md`。

- [ ] **Step 4: 汉化 .github/pull_request_template.md → .github/pull_request_template.zh-CN.md**

读取 `.github/pull_request_template.md`，翻译所有文本内容为中文，保存为 `.github/pull_request_template.zh-CN.md`。

- [ ] **Step 5: 验证根目录汉化文件**

运行: `ls -la CONTRIBUTING.zh-CN.md CHANGELOG.zh-CN.md SECURITY.zh-CN.md .github/pull_request_template.zh-CN.md`
预期: 4 个文件均存在

- [ ] **Step 6: 提交**

```bash
git add CONTRIBUTING.zh-CN.md CHANGELOG.zh-CN.md SECURITY.zh-CN.md .github/pull_request_template.zh-CN.md
git commit -m "docs: add Chinese translations for root-level markdown files"
```

---

### Task 2: 汉化 docs/ 核心文档

**Files:**
- Create: `docs/zh-CN/AGENTS.md`
- Create: `docs/zh-CN/ARCHITECTURE.md`
- Create: `docs/zh-CN/CLI-TOOLS.md`
- Create: `docs/zh-CN/COMMANDS.md`
- Create: `docs/zh-CN/CONFIGURATION.md`
- Create: `docs/zh-CN/FEATURES.md`
- Create: `docs/zh-CN/context-monitor.md`
- Create: `docs/zh-CN/workflow-discuss-mode.md`

- [ ] **Step 1: 汉化 docs/AGENTS.md → docs/zh-CN/AGENTS.md**

读取 `docs/AGENTS.md`，翻译所有文本内容为中文，保存为 `docs/zh-CN/AGENTS.md`。

- [ ] **Step 2: 汉化 docs/ARCHITECTURE.md → docs/zh-CN/ARCHITECTURE.md**

读取 `docs/ARCHITECTURE.md`（约528行），翻译所有文本内容为中文，保存为 `docs/zh-CN/ARCHITECTURE.md`。

- [ ] **Step 3: 汉化 docs/CLI-TOOLS.md → docs/zh-CN/CLI-TOOLS.md**

读取 `docs/CLI-TOOLS.md`，翻译所有文本内容为中文，保存为 `docs/zh-CN/CLI-TOOLS.md`。

- [ ] **Step 4: 汉化 docs/COMMANDS.md → docs/zh-CN/COMMANDS.md**

读取 `docs/COMMANDS.md`，翻译所有文本内容为中文，保存为 `docs/zh-CN/COMMANDS.md`。

- [ ] **Step 5: 汉化 docs/CONFIGURATION.md → docs/zh-CN/CONFIGURATION.md**

读取 `docs/CONFIGURATION.md`，翻译所有文本内容为中文，保存为 `docs/zh-CN/CONFIGURATION.md`。

- [ ] **Step 6: 汉化 docs/FEATURES.md → docs/zh-CN/FEATURES.md**

读取 `docs/FEATURES.md`，翻译所有文本内容为中文，保存为 `docs/zh-CN/FEATURES.md`。

- [ ] **Step 7: 汉化 docs/context-monitor.md → docs/zh-CN/context-monitor.md**

读取 `docs/context-monitor.md`，翻译所有文本内容为中文，保存为 `docs/zh-CN/context-monitor.md`。

- [ ] **Step 8: 汉化 docs/workflow-discuss-mode.md → docs/zh-CN/workflow-discuss-mode.md**

读取 `docs/workflow-discuss-mode.md`，翻译所有文本内容为中文，保存为 `docs/zh-CN/workflow-discuss-mode.md`。

- [ ] **Step 9: 验证 docs 汉化文件**

运行: `ls -la docs/zh-CN/`
预期: 包含 AGENTS.md, ARCHITECTURE.md, CLI-TOOLS.md, COMMANDS.md, CONFIGURATION.md, FEATURES.md, README.md, USER-GUIDE.md, context-monitor.md, workflow-discuss-mode.md

- [ ] **Step 10: 提交**

```bash
git add docs/zh-CN/
git commit -m "docs: add Chinese translations for docs/ core documentation"
```

---

### Task 3: 汉化 agents/ 目录（18 个文件）

**Files:**
- Create: `agents/gsd-advisor-researcher.zh-CN.md`
- Create: `agents/gsd-assumptions-analyzer.zh-CN.md`
- Create: `agents/gsd-codebase-mapper.zh-CN.md`
- Create: `agents/gsd-debugger.zh-CN.md`
- Create: `agents/gsd-executor.zh-CN.md`
- Create: `agents/gsd-integration-checker.zh-CN.md`
- Create: `agents/gsd-nyquist-auditor.zh-CN.md`
- Create: `agents/gsd-phase-researcher.zh-CN.md`
- Create: `agents/gsd-plan-checker.zh-CN.md`
- Create: `agents/gsd-planner.zh-CN.md`
- Create: `agents/gsd-project-researcher.zh-CN.md`
- Create: `agents/gsd-research-synthesizer.zh-CN.md`
- Create: `agents/gsd-roadmapper.zh-CN.md`
- Create: `agents/gsd-ui-auditor.zh-CN.md`
- Create: `agents/gsd-ui-checker.zh-CN.md`
- Create: `agents/gsd-ui-researcher.zh-CN.md`
- Create: `agents/gsd-user-profiler.zh-CN.md`
- Create: `agents/gsd-verifier.zh-CN.md`

- [ ] **Step 1: 汉化 agents/ 第一批 (gsd-advisor-researcher ~ gsd-executor, 5 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 2: 汉化 agents/ 第二批 (gsd-integration-checker ~ gsd-planner, 5 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 3: 汉化 agents/ 第三批 (gsd-project-researcher ~ gsd-ui-checker, 5 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 4: 汉化 agents/ 第四批 (gsd-ui-researcher ~ gsd-verifier, 3 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 5: 验证 agents 汉化文件**

运行: `ls agents/*.zh-CN.md | wc -l`
预期: 输出 18

- [ ] **Step 6: 提交**

```bash
git add agents/*.zh-CN.md
git commit -m "docs: add Chinese translations for all agent definitions"
```

---

### Task 4: 汉化 commands/gsd/ 目录（56 个文件）

**Files:**
- Create: `commands/gsd/*.zh-CN.md` (56 个文件)

- [ ] **Step 1: 汉化 commands/gsd/ 第一批 (add-backlog ~ check-todos, 7 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 2: 汉化 commands/gsd/ 第二批 (cleanup ~ discuss-phase, 5 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 3: 汉化 commands/gsd/ 第三批 (do ~ health, 5 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 4: 汉化 commands/gsd/ 第四批 (help ~ milestone-summary, 8 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 5: 汉化 commands/gsd/ 第五批 (new-milestone ~ progress, 9 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 6: 汉化 commands/gsd/ 第六批 (quick ~ session-report, 9 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 7: 汉化 commands/gsd/ 第七批 (set-profile ~ workstreams, 13 个文件)**

读取每个英文 .md 文件，翻译为中文，保存为对应的 .zh-CN.md 文件。

- [ ] **Step 8: 验证 commands 汉化文件**

运行: `ls commands/gsd/*.zh-CN.md | wc -l`
预期: 输出 56

- [ ] **Step 9: 提交**

```bash
git add commands/gsd/*.zh-CN.md
git commit -m "docs: add Chinese translations for all GSD command definitions"
```

---

### Task 5: 为 get-shit-done/bin/lib/*.cjs 添加中文注释（18 个核心库文件）

**Files:**
- Modify: `get-shit-done/bin/lib/commands.cjs`
- Modify: `get-shit-done/bin/lib/config.cjs`
- Modify: `get-shit-done/bin/lib/core.cjs`
- Modify: `get-shit-done/bin/lib/frontmatter.cjs`
- Modify: `get-shit-done/bin/lib/init.cjs`
- Modify: `get-shit-done/bin/lib/milestone.cjs`
- Modify: `get-shit-done/bin/lib/model-profiles.cjs`
- Modify: `get-shit-done/bin/lib/phase.cjs`
- Modify: `get-shit-done/bin/lib/profile-output.cjs`
- Modify: `get-shit-done/bin/lib/profile-pipeline.cjs`
- Modify: `get-shit-done/bin/lib/roadmap.cjs`
- Modify: `get-shit-done/bin/lib/security.cjs`
- Modify: `get-shit-done/bin/lib/state.cjs`
- Modify: `get-shit-done/bin/lib/template.cjs`
- Modify: `get-shit-done/bin/lib/uat.cjs`
- Modify: `get-shit-done/bin/lib/verify.cjs`
- Modify: `get-shit-done/bin/lib/workstream.cjs`
- Modify: `get-shit-done/bin/gsd-tools.cjs`

- [ ] **Step 1: 为 core.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/core.cjs`，为每个函数添加中文块注释说明用途，为关键逻辑添加行内注释。示例：

```javascript
/**
 * 核心工具模块 —— 共享工具函数、常量和内部辅助方法
 */

const fs = require('fs');           // 文件系统操作
const path = require('path');       // 路径处理
const { execSync, execFileSync, spawnSync } = require('child_process'); // 子进程执行

// ─── 路径辅助函数 ────────────────────────────────────────────────────────────

/** 将相对路径标准化为始终使用正斜杠（跨平台兼容）。 */
function toPosixPath(p) {
  return p.split(path.sep).join('/'); // 将系统路径分隔符替换为正斜杠
}
```

- [ ] **Step 2: 为 config.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/config.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 3: 为 commands.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/commands.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 4: 为 frontmatter.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/frontmatter.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 5: 为 init.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/init.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 6: 为 milestone.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/milestone.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 7: 为 model-profiles.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/model-profiles.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 8: 为 phase.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/phase.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 9: 为 profile-output.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/profile-output.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 10: 为 profile-pipeline.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/profile-pipeline.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 11: 为 roadmap.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/roadmap.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 12: 为 security.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/security.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 13: 为 state.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/state.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 14: 为 template.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/template.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 15: 为 uat.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/uat.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 16: 为 verify.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/verify.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 17: 为 workstream.cjs 添加中文注释**

读取 `get-shit-done/bin/lib/workstream.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 18: 为 gsd-tools.cjs 添加中文注释**

读取 `get-shit-done/bin/gsd-tools.cjs`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 19: 运行测试验证注释未破坏功能**

运行: `npm test`
预期: 所有测试通过（注释不应改变任何行为）

- [ ] **Step 20: 提交**

```bash
git add get-shit-done/bin/lib/*.cjs get-shit-done/bin/gsd-tools.cjs
git commit -m "docs: add Chinese comments to all core library files"
```

---

### Task 6: 为 sdk/src/*.ts 添加中文注释（19 个 SDK 文件）

**Files:**
- Modify: `sdk/src/cli-transport.ts`
- Modify: `sdk/src/cli.ts`
- Modify: `sdk/src/config.ts`
- Modify: `sdk/src/context-engine.ts`
- Modify: `sdk/src/event-stream.ts`
- Modify: `sdk/src/gsd-tools.ts`
- Modify: `sdk/src/index.ts`
- Modify: `sdk/src/init-runner.ts`
- Modify: `sdk/src/logger.ts`
- Modify: `sdk/src/milestone-runner.ts`
- Modify: `sdk/src/phase-prompt.ts`
- Modify: `sdk/src/phase-runner.ts`
- Modify: `sdk/src/plan-parser.ts`
- Modify: `sdk/src/prompt-builder.ts`
- Modify: `sdk/src/prompt-sanitizer.ts`
- Modify: `sdk/src/session-runner.ts`
- Modify: `sdk/src/tool-scoping.ts`
- Modify: `sdk/src/types.ts`
- Modify: `sdk/src/ws-transport.ts`

- [ ] **Step 1: 为 types.ts 添加中文注释**

读取 `sdk/src/types.ts`，为每个 interface、type 和字段添加中文注释。示例：

```typescript
/**
 * GSD-1 PLAN.md 结构的核心类型定义
 *
 * 这些类型描述了组成 GSD 计划文件的 YAML 前置元数据和 XML 任务体
 */

// ─── 前置元数据类型 ────────────────────────────────────────────────────────────

/** 必须存在的产出物定义 */
export interface MustHaveArtifact {
  path: string;          // 文件路径
  provides: string;      // 该文件提供的功能描述
  min_lines?: number;    // 最小行数要求
  exports?: string[];    // 必须导出的符号列表
  contains?: string;     // 文件中必须包含的内容
}
```

- [ ] **Step 2: 为 cli.ts 添加中文注释**

读取 `sdk/src/cli.ts`，为每个函数、class 和关键逻辑添加中文注释。

- [ ] **Step 3: 为 cli-transport.ts 添加中文注释**

读取 `sdk/src/cli-transport.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 4: 为 config.ts 添加中文注释**

读取 `sdk/src/config.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 5: 为 context-engine.ts 添加中文注释**

读取 `sdk/src/context-engine.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 6: 为 event-stream.ts 添加中文注释**

读取 `sdk/src/event-stream.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 7: 为 gsd-tools.ts 添加中文注释**

读取 `sdk/src/gsd-tools.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 8: 为 index.ts 添加中文注释**

读取 `sdk/src/index.ts`，为每个导出和关键逻辑添加中文注释。

- [ ] **Step 9: 为 init-runner.ts 添加中文注释**

读取 `sdk/src/init-runner.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 10: 为 logger.ts 添加中文注释**

读取 `sdk/src/logger.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 11: 为 milestone-runner.ts 添加中文注释**

读取 `sdk/src/milestone-runner.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 12: 为 phase-prompt.ts 添加中文注释**

读取 `sdk/src/phase-prompt.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 13: 为 phase-runner.ts 添加中文注释**

读取 `sdk/src/phase-runner.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 14: 为 plan-parser.ts 添加中文注释**

读取 `sdk/src/plan-parser.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 15: 为 prompt-builder.ts 添加中文注释**

读取 `sdk/src/prompt-builder.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 16: 为 prompt-sanitizer.ts 添加中文注释**

读取 `sdk/src/prompt-sanitizer.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 17: 为 session-runner.ts 添加中文注释**

读取 `sdk/src/session-runner.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 18: 为 tool-scoping.ts 添加中文注释**

读取 `sdk/src/tool-scoping.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 19: 为 ws-transport.ts 添加中文注释**

读取 `sdk/src/ws-transport.ts`，为每个函数和关键逻辑添加中文注释。

- [ ] **Step 20: 运行测试验证注释未破坏功能**

运行: `npm test`
预期: 所有测试通过

- [ ] **Step 21: 提交**

```bash
git add sdk/src/*.ts
git commit -m "docs: add Chinese comments to all SDK TypeScript source files"
```

---

### Task 7: 为 hooks/*.js 和脚本文件添加中文注释（8 个文件）

**Files:**
- Modify: `hooks/gsd-check-update.js`
- Modify: `hooks/gsd-context-monitor.js`
- Modify: `hooks/gsd-prompt-guard.js`
- Modify: `hooks/gsd-statusline.js`
- Modify: `hooks/gsd-workflow-guard.js`
- Modify: `bin/install.js`
- Modify: `scripts/build-hooks.js`
- Modify: `scripts/run-tests.cjs`

- [ ] **Step 1: 为 hooks/gsd-context-monitor.js 添加中文注释**

读取 `hooks/gsd-context-monitor.js`，为每个函数和关键逻辑添加中文注释。示例：

```javascript
#!/usr/bin/env node
// GSD 钩子版本: {{GSD_VERSION}}
// 上下文监控器 - PostToolUse/AfterTool 钩子（Gemini 使用 AfterTool）
// 从状态栏桥接文件中读取上下文指标，并在上下文使用率过高时注入警告。
// 这让 AGENT 能感知上下文限制（状态栏只对用户可见）。
//
// 工作原理：
// 1. 状态栏钩件将指标写入 /tmp/claude-ctx-{session_id}.json
// 2. 本钩子在每次工具使用后读取这些指标
// 3. 当剩余上下文低于阈值时，注入警告作为 additionalContext，
//    AGENT 会在对话中看到这些警告
```

- [ ] **Step 2: 为 hooks/gsd-check-update.js 添加中文注释**

读取并为每个函数和关键逻辑添加中文注释。

- [ ] **Step 3: 为 hooks/gsd-prompt-guard.js 添加中文注释**

读取并为每个函数和关键逻辑添加中文注释。

- [ ] **Step 4: 为 hooks/gsd-statusline.js 添加中文注释**

读取并为每个函数和关键逻辑添加中文注释。

- [ ] **Step 5: 为 hooks/gsd-workflow-guard.js 添加中文注释**

读取并为每个函数和关键逻辑添加中文注释。

- [ ] **Step 6: 为 bin/install.js 添加中文注释**

读取并为每个函数和关键逻辑添加中文注释。

- [ ] **Step 7: 为 scripts/build-hooks.js 添加中文注释**

读取并为每个函数和关键逻辑添加中文注释。

- [ ] **Step 8: 为 scripts/run-tests.cjs 添加中文注释**

读取并为每个函数和关键逻辑添加中文注释。

- [ ] **Step 9: 运行测试验证注释未破坏功能**

运行: `npm test`
预期: 所有测试通过

- [ ] **Step 10: 提交**

```bash
git add hooks/*.js bin/install.js scripts/build-hooks.js scripts/run-tests.cjs
git commit -m "docs: add Chinese comments to hooks and script files"
```

---

### Task 8: 最终验证

- [ ] **Step 1: 统计所有新建的中文翻译文件**

运行: `find . -name "*.zh-CN.md" -not -path "./node_modules/*" | wc -l`
预期: 约 84 个（1 个原有 + 83 个新建）

- [ ] **Step 2: 统计 docs/zh-CN/ 下的文件**

运行: `find docs/zh-CN -name "*.md" | wc -l`
预期: 约 23 个（8 个原有 + 8 个新建 + 7 个 references）

- [ ] **Step 3: 确认所有源代码文件都有中文注释**

运行: `grep -rl "// .*[一-龥]" get-shit-done/bin/lib/*.cjs sdk/src/*.ts hooks/*.js | wc -l`
预期: 等于或接近 47（所有源文件都包含中文注释）

- [ ] **Step 4: 运行完整测试套件**

运行: `npm test`
预期: 所有测试通过

- [ ] **Step 5: 提交最终状态**

```bash
git add -A
git commit -m "docs: complete Chinese localization and code commenting for entire project"
```

---

## 自检清单

1. **规范覆盖:** 每个未翻译的 .md 文件都有对应的汉化任务？所有 47 个源代码文件都有注释任务？
2. **占位符扫描:** 每个步骤都包含具体的文件路径和操作说明？
3. **类型一致性:** 汉化规则在所有任务中保持一致（技术术语保留英文、代码块不翻译等）？
