# 初始化时物化 new-project 配置

> **面向自动化工作器：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐任务执行本计划。步骤使用复选框（`- [ ]`）语法进行跟踪。

**目标：** 当 `/gsd:new-project` 创建 `.planning/config.json` 时，该文件包含所有有效默认值——不仅仅是用户选择的 6 个键——这样开发者无需阅读源码即可查看每个设置。

**架构：** 在 `config.cjs` 中添加一个 JS 函数 `buildNewProjectConfig(cwd, userChoices)` 作为新项目完整配置的唯一数据源。将其暴露为 CLI 命令 `config-new-project`。更新 `new-project.md` 工作流以调用此命令，而不是内联写入部分 JSON。

**技术栈：** Node.js/CommonJS，现有 gsd-tools CLI，`node:test` 用于测试。

---

## 背景：现状

`new-project.md` 第 5 步写入以下部分配置（AI 填充模板）：

```json
{
  "mode": "...", "granularity": "...", "parallelization": "...",
  "commit_docs": "...", "model_profile": "...",
  "workflow": { "research", "plan_check", "verifier", "nyquist_validation" }
}
```

缺失的键由 `loadConfig()` 在运行时静默解析：

- `search_gitignored: false`
- `brave_search: false`（或环境检测的 `true`）
- `git.branching_strategy: "none"`
- `git.phase_branch_template: "gsd/phase-{phase}-{slug}"`
- `git.milestone_branch_template: "gsd/{milestone}-{slug}"`

从一开始就应存在的完整配置：

```json
{
  "mode": "yolo|interactive",
  "granularity": "coarse|standard|fine",
  "model_profile": "balanced",
  "commit_docs": true,
  "parallelization": true,
  "search_gitignored": false,
  "brave_search": false,
  "git": {
    "branching_strategy": "none",
    "phase_branch_template": "gsd/phase-{phase}-{slug}",
    "milestone_branch_template: "gsd/{milestone}-{slug}"
  },
  "workflow": {
    "research": true,
    "plan_check": true,
    "verifier": true,
    "nyquist_validation": true
  }
}
```

---

## 文件映射

| 文件 | 操作 | 目的 |
|------|------|------|
| `get-shit-done/bin/lib/config.cjs` | 修改 | 添加 `buildNewProjectConfig()` + `cmdConfigNewProject()` |
| `get-shit-done/bin/gsd-tools.cjs` | 修改 | 注册 `config-new-project` case + 更新 usage 字符串 |
| `get-shit-done/workflows/new-project.md` | 修改 | 第 2a 步 + 第 5 步：用 CLI 调用替换内联 JSON 写入 |
| `tests/config.test.cjs` | 修改 | 添加 `config-new-project` 测试套件 |

---

## 任务 1：向 config.cjs 添加 `buildNewProjectConfig` 和 `cmdConfigNewProject`

**文件：**

- 修改：`get-shit-done/bin/lib/config.cjs`

- [ ] **步骤 1.1：先编写失败的测试**

在 `tests/config.test.cjs` 中添加（在 `config-get` 套件之后，`module.exports` 之前）：

```js
// ─── config-new-project ──────────────────────────────────────────────────────

describe('config-new-project command', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = createTempProject();
  });

  afterEach(() => {
    cleanup(tmpDir);
  });

  test('creates full config with all expected top-level and nested keys', () => {
    const choices = JSON.stringify({
      mode: 'interactive',
      granularity: 'standard',
      parallelization: true,
      commit_docs: true,
      model_profile: 'balanced',
      workflow: { research: true, plan_check: true, verifier: true, nyquist_validation: true },
    });
    const result = runGsdTools(['config-new-project', choices], tmpDir);
    assert.ok(result.success, `Command failed: ${result.error}`);

    const config = readConfig(tmpDir);

    // User choices present
    assert.strictEqual(config.mode, 'interactive');
    assert.strictEqual(config.granularity, 'standard');
    assert.strictEqual(config.parallelization, true);
    assert.strictEqual(config.commit_docs, true);
    assert.strictEqual(config.model_profile, 'balanced');

    // Defaults materialized
    assert.strictEqual(typeof config.search_gitignored, 'boolean');
    assert.strictEqual(typeof config.brave_search, 'boolean');

    // git section present with all three keys
    assert.ok(config.git && typeof config.git === 'object', 'git section should exist');
    assert.strictEqual(config.git.branching_strategy, 'none');
    assert.strictEqual(config.git.phase_branch_template, 'gsd/phase-{phase}-{slug}');
    assert.strictEqual(config.git.milestone_branch_template, 'gsd/{milestone}-{slug}');

    // workflow section present with all four keys
    assert.ok(config.workflow && typeof config.workflow === 'object', 'workflow section should exist');
    assert.strictEqual(config.workflow.research, true);
    assert.strictEqual(config.workflow.plan_check, true);
    assert.strictEqual(config.workflow.verifier, true);
    assert.strictEqual(config.workflow.nyquist_validation, true);
  });

  test('user choices override defaults', () => {
    const choices = JSON.stringify({
      mode: 'yolo',
      granularity: 'coarse',
      parallelization: false,
      commit_docs: false,
      model_profile: 'quality',
      workflow: { research: false, plan_check: false, verifier: true, nyquist_validation: false },
    });
    const result = runGsdTools(['config-new-project', choices], tmpDir);
    assert.ok(result.success, `Command failed: ${result.error}`);

    const config = readConfig(tmpDir);
    assert.strictEqual(config.mode, 'yolo');
    assert.strictEqual(config.granularity, 'coarse');
    assert.strictEqual(config.parallelization, false);
    assert.strictEqual(config.commit_docs, false);
    assert.strictEqual(config.model_profile, 'quality');
    assert.strictEqual(config.workflow.research, false);
    assert.strictEqual(config.workflow.plan_check, false);
    assert.strictEqual(config.workflow.verifier, true);
    assert.strictEqual(config.workflow.nyquist_validation, false);
    // Defaults still present for non-chosen keys
    assert.strictEqual(config.git.branching_strategy, 'none');
    assert.strictEqual(typeof config.search_gitignored, 'boolean');
  });

  test('works with empty choices — all defaults materialized', () => {
    const result = runGsdTools(['config-new-project', '{}'], tmpDir);
    assert.ok(result.success, `Command failed: ${result.error}`);

    const config = readConfig(tmpDir);
    assert.strictEqual(config.model_profile, 'balanced');
    assert.strictEqual(config.commit_docs, true);
    assert.strictEqual(config.parallelization, true);
    assert.strictEqual(config.search_gitignored, false);
    assert.ok(config.git && typeof config.git === 'object');
    assert.strictEqual(config.git.branching_strategy, 'none');
    assert.ok(config.workflow && typeof config.workflow === 'object');
    assert.strictEqual(config.workflow.nyquist_validation, true);
  });

  test('is idempotent — returns already_exists if config exists', () => {
    // First call: create
    const choices = JSON.stringify({ mode: 'yolo', granularity: 'fine' });
    const first = runGsdTools(['config-new-project', choices], tmpDir);
    assert.ok(first.success, `First call failed: ${first.error}`);
    const firstOut = JSON.parse(first.output);
    assert.strictEqual(firstOut.created, true);

    // Second call: idempotent
    const second = runGsdTools(['config-new-project', choices], tmpDir);
    assert.ok(second.success, `Second call failed: ${second.error}`);
    const secondOut = JSON.parse(second.output);
    assert.strictEqual(secondOut.created, false);
    assert.strictEqual(secondOut.reason, 'already_exists');

    // Config unchanged
    const config = readConfig(tmpDir);
    assert.strictEqual(config.mode, 'yolo');
    assert.strictEqual(config.granularity, 'fine');
  });

  test('auto_advance in workflow choices is preserved', () => {
    const choices = JSON.stringify({
      mode: 'yolo',
      granularity: 'standard',
      workflow: { research: true, plan_check: true, verifier: true, nyquist_validation: true, auto_advance: true },
    });
    const result = runGsdTools(['config-new-project', choices], tmpDir);
    assert.ok(result.success, `Command failed: ${result.error}`);

    const config = readConfig(tmpDir);
    assert.strictEqual(config.workflow.auto_advance, true);
  });

  test('rejects invalid JSON choices', () => {
    const result = runGsdTools(['config-new-project', '{not-json}'], tmpDir);
    assert.strictEqual(result.success, false);
    assert.ok(result.error.includes('Invalid JSON'), `Expected "Invalid JSON" in: ${result.error}`);
  });

  test('output JSON has created:true on success', () => {
    const choices = JSON.stringify({ mode: 'interactive', granularity: 'standard' });
    const result = runGsdTools(['config-new-project', choices], tmpDir);
    assert.ok(result.success, `Command failed: ${result.error}`);
    const out = JSON.parse(result.output);
    assert.strictEqual(out.created, true);
    assert.strictEqual(out.path, '.planning/config.json');
  });
});
```

- [ ] **步骤 1.2：运行失败的测试以确认它们失败**

```bash
cd /Users/diego/Dev/get-shit-done
node --test tests/config.test.cjs 2>&1 | grep -E "config-new-project|FAIL|Error"
```

预期结果：所有 `config-new-project` 测试失败，提示 "config-new-project is not a valid command" 或类似信息。

- [ ] **步骤 1.3：在 config.cjs 中实现 `buildNewProjectConfig` 和 `cmdConfigNewProject`**

在 `get-shit-done/bin/lib/config.cjs` 中，在 `validateKnownConfigKeyPath` 函数之后（约第 35 行）和 `ensureConfigFile` 之前添加以下代码：

```js
/**
 * 构建新项目的完全物化配置。
 *
 * 按优先级递增顺序合并：
 *   1. 硬编码默认值
 *   2. 用户级默认值（来自 ~/.gsd/defaults.json，如果存在）
 *   3. userChoices（用户在 new-project 期间明确选择的设置）
 *
 * 返回普通对象——不写入任何文件。
 */
function buildNewProjectConfig(cwd, userChoices) {
  const choices = userChoices || {};
  const homedir = require('os').homedir();

  // 检测 Brave Search API 密钥可用性
  const braveKeyFile = path.join(homedir, '.gsd', 'brave_api_key');
  const hasBraveSearch = !!(process.env.BRAVE_API_KEY || fs.existsSync(braveKeyFile));

  // 从 ~/.gsd/defaults.json 加载用户级默认值
  const globalDefaultsPath = path.join(homedir, '.gsd', 'defaults.json');
  let userDefaults = {};
  try {
    if (fs.existsSync(globalDefaultsPath)) {
      userDefaults = JSON.parse(fs.readFileSync(globalDefaultsPath, 'utf-8'));
      // 迁移已弃用的 "depth" 键到 "granularity"
      if ('depth' in userDefaults && !('granularity' in userDefaults)) {
        const depthToGranularity = { quick: 'coarse', standard: 'standard', comprehensive: 'fine' };
        userDefaults.granularity = depthToGranularity[userDefaults.depth] || userDefaults.depth;
        delete userDefaults.depth;
        try {
          fs.writeFileSync(globalDefaultsPath, JSON.stringify(userDefaults, null, 2), 'utf-8');
        } catch {}
      }
    }
  } catch {
    // 忽略格式错误的全局默认值
  }

  const hardcoded = {
    model_profile: 'balanced',
    commit_docs: true,
    parallelization: true,
    search_gitignored: false,
    brave_search: hasBraveSearch,
    git: {
      branching_strategy: 'none',
      phase_branch_template: 'gsd/phase-{phase}-{slug}',
      milestone_branch_template: 'gsd/{milestone}-{slug}',
    },
    workflow: {
      research: true,
      plan_check: true,
      verifier: true,
      nyquist_validation: true,
    },
  };

  // 三级合并：hardcoded <- userDefaults <- choices
  return {
    ...hardcoded,
    ...userDefaults,
    ...choices,
    git: {
      ...hardcoded.git,
      ...(userDefaults.git || {}),
      ...(choices.git || {}),
    },
    workflow: {
      ...hardcoded.workflow,
      ...(userDefaults.workflow || {}),
      ...(choices.workflow || {}),
    },
  };
}

/**
 * 命令：为新项目创建完全物化的 .planning/config.json。
 *
 * 接受用户选择的设置作为 JSON 字符串（用户在 /gsd:new-project 期间
 * 明确配置的键）。所有剩余键从硬编码默认值和可选的 ~/.gsd/defaults.json 填充。
 *
 * 幂等性：如果 config.json 已存在，返回 { created: false }。
 */
function cmdConfigNewProject(cwd, choicesJson, raw) {
  const configPath = path.join(cwd, '.planning', 'config.json');
  const planningDir = path.join(cwd, '.planning');

  // 幂等性：不覆盖现有配置
  if (fs.existsSync(configPath)) {
    output({ created: false, reason: 'already_exists' }, raw, 'exists');
    return;
  }

  // 解析用户选择
  let userChoices = {};
  if (choicesJson && choicesJson.trim() !== '') {
    try {
      userChoices = JSON.parse(choicesJson);
    } catch (err) {
      error('Invalid JSON for config-new-project: ' + err.message);
    }
  }

  // 确保 .planning 目录存在
  try {
    if (!fs.existsSync(planningDir)) {
      fs.mkdirSync(planningDir, { recursive: true });
    }
  } catch (err) {
    error('Failed to create .planning directory: ' + err.message);
  }

  const config = buildNewProjectConfig(cwd, userChoices);

  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
    output({ created: true, path: '.planning/config.json' }, raw, 'created');
  } catch (err) {
    error('Failed to write config.json: ' + err.message);
  }
}
```

同时将 `cmdConfigNewProject` 添加到 `config.cjs` 底部的 `module.exports` 中。

- [ ] **步骤 1.4：运行测试验证通过**

```bash
cd /Users/diego/Dev/get-shit-done
node --test tests/config.test.cjs 2>&1 | tail -20
```

预期结果：所有 `config-new-project` 测试通过。现有测试仍然通过。

- [ ] **步骤 1.5：提交**

```bash
cd /Users/diego/Dev/get-shit-done
git add get-shit-done/bin/lib/config.cjs tests/config.test.cjs
git commit -m "feat: add config-new-project command for full config materialization"
```

---

## 任务 2：在 gsd-tools.cjs 中注册 `config-new-project`

**文件：**

- 修改：`get-shit-done/bin/gsd-tools.cjs`

- [ ] **步骤 2.1：在 gsd-tools.cjs 的 switch 中添加 case**

在 `config-get` case 之后（约第 401 行），添加：

```js
    case 'config-new-project': {
      config.cmdConfigNewProject(cwd, args[1], raw);
      break;
    }
```

同时更新第 178 行的 usage 字符串以包含 `config-new-project`：

当前：`...config-ensure-section, init`
新的：`...config-ensure-section, config-new-project, init`

- [ ] **步骤 2.2：冒烟测试 CLI 注册**

```bash
cd /Users/diego/Dev/get-shit-done
node get-shit-done/bin/gsd-tools.cjs config-new-project '{"mode":"interactive","granularity":"standard"}' --cwd /tmp/gsd-smoke-$(date +%s)
```

预期结果：输出 `{"created":true,"path":".planning/config.json"}`（或类似内容）。

清理：`rm -rf /tmp/gsd-smoke-*`

- [ ] **步骤 2.3：运行完整测试套件**

```bash
cd /Users/diego/Dev/get-shit-done
node --test tests/config.test.cjs 2>&1 | tail -10
```

预期结果：全部通过。

- [ ] **步骤 2.4：提交**

```bash
cd /Users/diego/Dev/get-shit-done
git add get-shit-done/bin/gsd-tools.cjs
git commit -m "feat: register config-new-project in gsd-tools CLI router"
```

---

## 任务 3：更新 new-project.md 工作流以使用 config-new-project

**文件：**

- 修改：`get-shit-done/workflows/new-project.md`

这是核心变更。有两个地方需要更新：

- **第 2a 步**（自动模式配置创建，约第 168-195 行）
- **第 5 步**（交互模式配置创建，约第 470-498 行）

- [ ] **步骤 3.1：更新第 2a 步（自动模式）**

在第 2a 步中找到创建 config.json 的代码块：

```markdown
创建 `.planning/config.json`，mode 设为 "yolo"：

```json
{
  "mode": "yolo",
  "granularity": "[selected]",
  ...
}
```
```

将内联 JSON 写入指令替换为：

```markdown
使用 CLI 创建 `.planning/config.json`（自动填充所有默认值）：

```bash
mkdir -p .planning
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" config-new-project "$(cat <<'CHOICES'
{
  "mode": "yolo",
  "granularity": "[selected: coarse|standard|fine]",
  "parallelization": [true|false],
  "commit_docs": [true|false],
  "model_profile": "[selected: quality|balanced|budget|inherit]",
  "workflow": {
    "research": [true|false],
    "plan_check": [true|false],
    "verifier": [true|false],
    "nyquist_validation": [true|false],
    "auto_advance": true
  }
}
CHOICES
)"
```

该命令将你的选择与所有运行时默认值（`search_gitignored`、`brave_search`、`git` 部分）合并，生成完全物化的配置。
```

- [ ] **步骤 3.2：更新第 5 步（交互模式）**

在第 5 步中找到创建 config.json 的代码块：

```markdown
创建包含所有设置的 `.planning/config.json`：

```json
{
  "mode": "yolo|interactive",
  ...
}
```
```

替换为：

```markdown
使用 CLI 创建 `.planning/config.json`（自动填充所有默认值）：

```bash
mkdir -p .planning
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" config-new-project "$(cat <<'CHOICES'
{
  "mode": "[selected: yolo|interactive]",
  "granularity": "[selected: coarse|standard|fine]",
  "parallelization": [true|false],
  "commit_docs": [true|false],
  "model_profile": "[selected: quality|balanced|budget|inherit]",
  "workflow": {
    "research": [true|false],
    "plan_check": [true|false],
    "verifier": [true|false],
    "nyquist_validation": [true|false]
  }
}
CHOICES
)"
```

该命令将你的选择与所有运行时默认值（`search_gitignored`、`brave_search`、`git` 部分）合并，生成完全物化的配置。
```

- [ ] **步骤 3.3：验证工作流文件读取正确**

```bash
cd /Users/diego/Dev/get-shit-done
grep -n "config-new-project\|config\.json\|CHOICES" get-shit-done/workflows/new-project.md
```

预期结果：2 处 `config-new-project`（每步一处），不再有用于配置创建的内联 JSON 模板。

- [ ] **步骤 3.4：提交**

```bash
cd /Users/diego/Dev/get-shit-done
git add get-shit-done/workflows/new-project.md
git commit -m "feat: use config-new-project in new-project workflow for full config materialization"
```

---

## 任务 4：验证

- [ ] **步骤 4.1：运行完整测试套件**

```bash
cd /Users/diego/Dev/get-shit-done
node --test tests/ 2>&1 | tail -30
```

预期结果：所有测试通过（无回归）。

- [ ] **步骤 4.2：手动端到端验证**

模拟 `new-project.md` 为新项目执行的操作：

```bash
# 创建一个新的项目目录
TMP=$(mktemp -d)
cd "$TMP"

# 第 1 步模拟：init new-project 返回的内容
node /Users/diego/Dev/get-shit-done/get-shit-done/bin/gsd-tools.cjs init new-project --cwd "$TMP"

# 第 5 步模拟：创建完整配置
node /Users/diego/Dev/get-shit-done/get-shit-done/bin/gsd-tools.cjs config-new-project '{
  "mode": "interactive",
  "granularity": "standard",
  "parallelization": true,
  "commit_docs": true,
  "model_profile": "balanced",
  "workflow": {
    "research": true,
    "plan_check": true,
    "verifier": true,
    "nyquist_validation": true
  }
}' --cwd "$TMP"

# 验证文件具有全部 12 个预期键
echo "=== 生成的 config.json ==="
cat "$TMP/.planning/config.json"

# 清理
rm -rf "$TMP"
```

预期输出：一个包含 `mode`、`granularity`、`model_profile`、`commit_docs`、`parallelization`、`search_gitignored`、`brave_search`、`git`（3 个子键）、`workflow`（4 个子键）的 config.json——共 12 个顶级键（或将 `git` 和 `workflow` 各算作一个键则为 10 个）。

- [ ] **步骤 4.3：验证幂等性**

```bash
TMP=$(mktemp -d)
CHOICES='{"mode":"yolo","granularity":"coarse"}'

node /Users/diego/Dev/get-shit-done/get-shit-done/bin/gsd-tools.cjs config-new-project "$CHOICES" --cwd "$TMP"
FIRST=$(cat "$TMP/.planning/config.json")

# 第二次调用应为无操作
node /Users/diego/Dev/get-shit-done/get-shit-done/bin/gsd-tools.cjs config-new-project "$CHOICES" --cwd "$TMP"
SECOND=$(cat "$TMP/.planning/config.json")

[ "$FIRST" = "$SECOND" ] && echo "IDEMPOTENT: OK" || echo "IDEMPOTENT: FAIL"
rm -rf "$TMP"
```

预期结果：`IDEMPOTENT: OK`

- [ ] **步骤 4.4：验证 loadConfig 仍能正确读取新格式**

```bash
TMP=$(mktemp -d)
node /Users/diego/Dev/get-shit-done/get-shit-done/bin/gsd-tools.cjs config-new-project '{
  "mode":"yolo","granularity":"standard","parallelization":true,"commit_docs":true,
  "model_profile":"balanced",
  "workflow":{"research":true,"plan_check":false,"verifier":true,"nyquist_validation":true}
}' --cwd "$TMP"

# loadConfig 应正确读取 plan_check（嵌套为 workflow.plan_check）
node /Users/diego/Dev/get-shit-done/get-shit-done/bin/gsd-tools.cjs config-get workflow.plan_check --cwd "$TMP"
# 预期：false

node /Users/diego/Dev/get-shit-done/get-shit-done/bin/gsd-tools.cjs config-get git.branching_strategy --cwd "$TMP"
# 预期："none"

rm -rf "$TMP"
```

- [ ] **步骤 4.5：最终完整测试套件 + 提交**

```bash
cd /Users/diego/Dev/get-shit-done
node --test tests/ 2>&1 | grep -E "pass|fail|error" | tail -5
```

预期结果：全部通过，0 失败。

---

## 附录：上游 PR 描述

```
feat: 在 new-project 初始化时物化所有配置默认值

**问题：**
`/gsd:new-project` 创建的 `.planning/config.json` 仅包含用户在引导期间
明确选择的 6 个键。另外 5 个键（`search_gitignored`、`brave_search`、
`git.branching_strategy`、`git.phase_branch_template`、
`git.milestone_branch_template`）由 `loadConfig()` 在运行时静默解析但
从未写入磁盘。

这造成两个问题：
1. **可发现性**：用户不阅读源码就无法看到或理解 `git.branching_strategy`——
   它不会出现在配置中。
2. **隐式扩展**：当 `/gsd:settings` 或 `config-set` 首次写入配置时，
   这些键仍然不会被添加。配置只反映有效配置的一小部分。

**解决方案：**
在 `gsd-tools.cjs` 中添加 `config-new-project` CLI 命令。该命令：
- 接受用户选择的值作为 JSON
- 将它们与所有运行时默认值（包括环境检测的 `brave_search`）合并
- 一次性写入完全物化的配置

更新 `new-project.md` 工作流（第 2a 步和第 5 步）以调用此命令，
而不是写入硬编码的部分 JSON 模板。默认值现在只存在于一个地方：
`config.cjs` 中的 `buildNewProjectConfig()`。

**为什么这是保守的：**
- 不修改 `loadConfig()`、`ensureConfigFile()` 或任何读取路径
- 不引入新的配置键
- 无语义变更——与系统之前静默解析的值相同
- 完全向后兼容：`loadConfig()` 继续同时处理旧的部分格式（现有项目）
  和新的完整格式
- 幂等性：重复调用 `config-new-project` 是安全的
- 无新的用户可见标志

**为什么这提高了可发现性：**
开发者首次打开 `.planning/config.json` 时，现在可以看到
`git.branching_strategy: "none"`，并立即理解分支策略是可用且可配置的，
无需阅读 GSD 源码。
```
