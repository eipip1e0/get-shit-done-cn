<overview>
GSD 框架的 Git 集成。
</overview>

<core_principle>

**提交成果，而非过程。**

Git 日志应像已交付内容的变更日志，而不是规划活动的日记。
</core_principle>

<commit_points>

| 事件 | 提交？ | 原因 |
|------|--------|------|
| BRIEF + ROADMAP 创建 | 是 | 项目初始化 |
| PLAN.md 创建 | 否 | 中间产物 — 随 plan 完成一起提交 |
| RESEARCH.md 创建 | 否 | 中间产物 |
| DISCOVERY.md 创建 | 否 | 中间产物 |
| **Task 完成** | 是 | 原子工作单元（每个 task 1 次提交） |
| **Plan 完成** | 是 | 元数据提交（SUMMARY + STATE + ROADMAP） |
| Handoff 创建 | 是 | WIP 状态已保存 |

</commit_points>

<git_check>

```bash
[ -d .git ] && echo "GIT_EXISTS" || echo "NO_GIT"
```

如果 NO_GIT：静默运行 `git init`。GSD 项目始终拥有自己的仓库。
</git_check>

<commit_formats>

<format name="initialization">
## 项目初始化（brief + roadmap 一起）

```
docs: initialize [project-name] ([N] phases)

[PROJECT.md 的一句话描述]

Phases:
1. [phase-name]: [目标]
2. [phase-name]: [目标]
3. [phase-name]: [目标]
```

提交内容：

```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs: initialize [project-name] ([N] phases)" --files .planning/
```

</format>

<format name="task-completion">
## Task 完成（Plan 执行期间）

每个 task 在完成后立即提交。

> **并行 agent：** 当作为并行执行器运行时（由 execute-phase 生成），
> 在所有提交中使用 `--no-verify` 以避免 pre-commit hook 锁竞争。
> 编排器在所有 agent 完成后统一验证 hooks。

```
{type}({phase}-{plan}): {task-name}

- [关键变更 1]
- [关键变更 2]
- [关键变更 3]
```

**提交类型：**
- `feat` — 新功能/特性
- `fix` — Bug 修复
- `test` — 仅测试（TDD RED phase）
- `refactor` — 代码清理（TDD REFACTOR phase）
- `perf` — 性能改进
- `chore` — 依赖、配置、工具

**示例：**

```bash
# 标准 task
git add src/api/auth.ts src/types/user.ts
git commit -m "feat(08-02): create user registration endpoint

- POST /auth/register validates email and password
- Checks for duplicate users
- Returns JWT token on success
"

# TDD task - RED phase
git add src/__tests__/jwt.test.ts
git commit -m "test(07-02): add failing test for JWT generation

- Tests token contains user ID claim
- Tests token expires in 1 hour
- Tests signature verification
"

# TDD task - GREEN phase
git add src/utils/jwt.ts
git commit -m "feat(07-02): implement JWT generation

- Uses jose library for signing
- Includes user ID and expiry claims
- Signs with HS256 algorithm
"
```

</format>

<format name="plan-completion">
## Plan 完成（所有 Task 完成后）

所有 task 提交后，一个最终的元数据提交捕获 plan 完成状态。

```
docs({phase}-{plan}): complete [plan-name] plan

Tasks completed: [N]/[N]
- [Task 1 名称]
- [Task 2 名称]
- [Task 3 名称]

SUMMARY: .planning/phases/XX-name/{phase}-{plan}-SUMMARY.md
```

提交内容：

```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs({phase}-{plan}): complete [plan-name] plan" --files .planning/phases/XX-name/{phase}-{plan}-PLAN.md .planning/phases/XX-name/{phase}-{plan}-SUMMARY.md .planning/STATE.md .planning/ROADMAP.md
```

**注意：** 代码文件不包含在内 — 已按 task 提交。

</format>

<format name="handoff">
## Handoff（WIP）

```
wip: [phase-name] paused at task [X]/[Y]

Current: [task 名称]
[如果被阻塞：] Blocked: [原因]
```

提交内容：

```bash
node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "wip: [phase-name] paused at task [X]/[Y]" --files .planning/
```

</format>
</commit_formats>

<example_log>

**旧方案（按 plan 提交）：**
```
a7f2d1 feat(checkout): Stripe payments with webhook verification
3e9c4b feat(products): catalog with search, filters, and pagination
8a1b2c feat(auth): JWT with refresh rotation using jose
5c3d7e feat(foundation): Next.js 15 + Prisma + Tailwind scaffold
2f4a8d docs: initialize ecommerce-app (5 phases)
```

**新方案（按 task 提交）：**
```
# Phase 04 - Checkout
1a2b3c docs(04-01): complete checkout flow plan
4d5e6f feat(04-01): add webhook signature verification
7g8h9i feat(04-01): implement payment session creation
0j1k2l feat(04-01): create checkout page component

# Phase 03 - Products
3m4n5o docs(03-02): complete product listing plan
6p7q8r feat(03-02): add pagination controls
9s0t1u feat(03-02): implement search and filters
2v3w4x feat(03-01): create product catalog schema

# Phase 02 - Auth
5y6z7a docs(02-02): complete token refresh plan
8b9c0d feat(02-02): implement refresh token rotation
1e2f3g test(02-02): add failing test for token refresh
4h5i6j docs(02-01): complete JWT setup plan
7k8l9m feat(02-01): add JWT generation and validation
0n1o2p chore(02-01): install jose library

# Phase 01 - Foundation
3q4r5s docs(01-01): complete scaffold plan
6t7u8v feat(01-01): configure Tailwind and globals
9w0x1y feat(01-01): set up Prisma with database
2z3a4b feat(01-01): create Next.js 15 project

# Initialization
5c6d7e docs: initialize ecommerce-app (5 phases)
```

每个 plan 产生 2-4 次提交（tasks + 元数据）。清晰、细粒度、可二分查找。

</example_log>

<anti_patterns>

**仍然不要提交的（中间产物）：**
- PLAN.md 创建（随 plan 完成一起提交）
- RESEARCH.md（中间产物）
- DISCOVERY.md（中间产物）
- 微小的规划调整
- "修复 roadmap 中的拼写错误"

**要提交的（成果）：**
- 每个 task 完成（feat/fix/test/refactor）
- Plan 完成元数据（docs）
- 项目初始化（docs）

**关键原则：** 提交可运行的代码和已交付的成果，而非规划过程。

</anti_patterns>

<commit_strategy_rationale>

## 为什么按 Task 提交？

**AI 上下文工程：**
- Git 历史成为未来 Claude session 的主要上下文来源
- `git log --grep="{phase}-{plan}"` 显示某个 plan 的所有工作
- `git diff <hash>^..<hash>` 显示每个 task 的确切变更
- 减少对解析 SUMMARY.md 的依赖 = 为实际工作提供更多上下文

**失败恢复：**
- Task 1 已提交，Task 2 失败
- Claude 在下一个 session 中：看到 task 1 已完成，可以重试 task 2
- 可以 `git reset --hard` 到最后一个成功的 task

**调试：**
- `git bisect` 找到确切的失败 task，而不仅是失败的 plan
- `git blame` 将代码行追溯到具体的 task 上下文
- 每次提交都可以独立回退

**可观测性：**
- 独立开发者 + Claude workflow 受益于细粒度的归属
- 原子提交是 git 最佳实践
- 当消费者是 Claude 而非人类时，"提交噪音"无关紧要

</commit_strategy_rationale>

<sub_repos_support>

## 多仓库 Workspace 支持（sub_repos）

对于拥有独立 git 仓库的 workspace（例如 `backend/`、`frontend/`、`shared/`），GSD 将提交路由到每个仓库独立执行。

### 配置

在 `.planning/config.json` 中，在 `planning.sub_repos` 下列出子仓库目录：

```json
{
  "planning": {
    "commit_docs": false,
    "sub_repos": ["backend", "frontend", "shared"]
  }
}
```

设置 `commit_docs: false` 使规划文档保留在本地，不提交到任何子仓库。

### 工作原理

1. **自动检测：** 在 `/gsd:new-project` 期间，检测拥有独立 `.git` 文件夹的目录并提供选择作为子仓库。后续运行时，`loadConfig` 自动将 `sub_repos` 列表与文件系统同步 — 添加新创建的仓库并移除已删除的。这意味着当磁盘上的仓库发生变化时，`config.json` 可能会被自动重写。
2. **文件分组：** 代码文件按其子仓库前缀分组（例如 `backend/src/api/users.ts` 属于 `backend/` 仓库）。
3. **独立提交：** 每个子仓库通过 `gsd-tools.cjs commit-to-subrepo` 接收自己的原子提交。文件路径在暂存前被转换为相对于子仓库根目录的路径。
4. **规划保持本地：** `.planning/` 目录不被提交；它充当跨仓库协调的角色。

### 提交路由

当配置了 `sub_repos` 时，使用 `commit-to-subrepo` 替代标准 `commit` 命令：

```bash
node ~/.claude/get-shit-done/bin/gsd-tools.cjs commit-to-subrepo "feat(02-01): add user API" \
  --files backend/src/api/users.ts backend/src/types/user.ts frontend/src/components/UserForm.tsx
```

这将 `src/api/users.ts` 和 `src/types/user.ts` 暂存到 `backend/` 仓库，将 `src/components/UserForm.tsx` 暂存到 `frontend/` 仓库，然后以相同消息独立提交每个仓库。

不匹配任何已配置子仓库的文件将被报告为未匹配。

</sub_repos_support>
