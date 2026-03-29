<overview>
Plan 自主执行。Checkpoints 规范化了需要人工验证或决策的交互节点。

**核心原则：** Claude 通过 CLI/API 自动化一切。Checkpoints 用于验证和决策，而非手动操作。

**黄金法则：**
1. **如果 Claude 能运行它，Claude 就运行它** — 绝不要求用户执行 CLI 命令、启动服务器或运行构建
2. **Claude 设置验证环境** — 启动开发服务器、填充数据库、配置环境变量
3. **用户只做需要人类判断的事** — 视觉检查、UX 评估、"感觉对不对？"
4. **密钥来自用户，自动化来自 Claude** — 请求 API 密钥，然后 Claude 通过 CLI 使用它们
5. **Auto 模式绕过验证/决策 checkpoints** — 当 config 中 `workflow._auto_chain_active` 或 `workflow.auto_advance` 为 true 时：human-verify 自动批准，decision 自动选择第一个选项，human-action 仍然停止（认证关口不可自动化）
</overview>

<checkpoint_types>

<type name="human-verify">
## checkpoint:human-verify（最常见 - 90%）

**何时使用：** Claude 完成了自动化工作，由人类确认其正常运行。

**适用于：**
- 视觉 UI 检查（布局、样式、响应式）
- 交互流程（点击向导、测试用户流程）
- 功能验证（功能按预期工作）
- 音频/视频播放质量
- 动画流畅度
- 无障碍测试

**结构：**
```xml
<task type="checkpoint:human-verify" gate="blocking">
  <what-built>[Claude 自动化并部署/构建的内容]</what-built>
  <how-to-verify>
    [测试的具体步骤 — URL、命令、预期行为]
  </how-to-verify>
  <resume-signal>[继续方式 — "approved"、"yes" 或描述问题]</resume-signal>
</task>
```

**示例：UI 组件（展示关键模式：Claude 在 checkpoint 前启动服务器）**
```xml
<task type="auto">
  <name>构建响应式 dashboard 布局</name>
  <files>src/components/Dashboard.tsx, src/app/dashboard/page.tsx</files>
  <action>创建包含侧边栏、头部和内容区域的 dashboard。使用 Tailwind 响应式类实现移动端适配。</action>
  <verify>npm run build 成功，无 TypeScript 错误</verify>
  <done>Dashboard 组件无错误构建完成</done>
</task>

<task type="auto">
  <name>启动开发服务器以供验证</name>
  <action>在后台运行 `npm run dev`，等待 "ready" 消息，捕获端口</action>
  <verify>fetch http://localhost:3000 返回 200</verify>
  <done>开发服务器运行于 http://localhost:3000</done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>响应式 dashboard 布局 — 开发服务器运行于 http://localhost:3000</what-built>
  <how-to-verify>
    访问 http://localhost:3000/dashboard 并验证：
    1. 桌面端 (>1024px)：侧边栏在左侧，内容在右侧，头部在顶部
    2. 平板 (768px)：侧边栏折叠为汉堡菜单
    3. 移动端 (375px)：单列布局，底部导航出现
    4. 任何尺寸下无布局偏移或横向滚动
  </how-to-verify>
  <resume-signal>输入 "approved" 或描述布局问题</resume-signal>
</task>
```

**示例：Xcode 构建**
```xml
<task type="auto">
  <name>使用 Xcode 构建 macOS 应用</name>
  <files>App.xcodeproj, Sources/</files>
  <action>运行 `xcodebuild -project App.xcodeproj -scheme App build`。检查输出中的编译错误。</action>
  <verify>构建输出包含 "BUILD SUCCEEDED"，无错误</verify>
  <done>应用构建成功</done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>已构建的 macOS 应用位于 DerivedData/Build/Products/Debug/App.app</what-built>
  <how-to-verify>
    打开 App.app 并测试：
    - 应用启动无崩溃
    - 菜单栏图标出现
    - 偏好设置窗口正确打开
    - 无视觉故障或布局问题
  </how-to-verify>
  <resume-signal>输入 "approved" 或描述问题</resume-signal>
</task>
```
</type>

<type name="decision">
## checkpoint:decision（9%）

**何时使用：** 人类必须做出影响实现方向的选择。

**适用于：**
- 技术选型（选择哪个认证提供商、哪个数据库）
- 架构决策（monorepo vs 独立仓库）
- 设计选择（配色方案、布局方式）
- 功能优先级（构建哪个变体）
- 数据模型决策（schema 结构）

**结构：**
```xml
<task type="checkpoint:decision" gate="blocking">
  <decision>[正在决定的内容]</decision>
  <context>[为什么这个决策很重要]</context>
  <options>
    <option id="option-a">
      <name>[选项名称]</name>
      <pros>[优点]</pros>
      <cons>[权衡]</cons>
    </option>
    <option id="option-b">
      <name>[选项名称]</name>
      <pros>[优点]</pros>
      <cons>[权衡]</cons>
    </option>
  </options>
  <resume-signal>[如何表示选择]</resume-signal>
</task>
```

**示例：认证提供商选择**
```xml
<task type="checkpoint:decision" gate="blocking">
  <decision>选择认证提供商</decision>
  <context>
    应用需要用户认证。三个可靠选项各有不同的权衡。
  </context>
  <options>
    <option id="supabase">
      <name>Supabase Auth</name>
      <pros>与我们使用的 Supabase DB 内置集成，慷慨的免费额度，行级安全集成</pros>
      <cons>UI 可定制性较低，绑定 Supabase 生态</cons>
    </option>
    <option id="clerk">
      <name>Clerk</name>
      <pros>精美的预制 UI，最佳开发者体验，优秀的文档</pros>
      <cons>超过 1 万 MAU 后收费，供应商锁定</cons>
    </option>
    <option id="nextauth">
      <name>NextAuth.js</name>
      <pros>免费，自托管，最大控制权，广泛采用</pros>
      <cons>更多设置工作，自行管理安全更新，UI 需自行开发</cons>
    </option>
  </options>
  <resume-signal>选择：supabase、clerk 或 nextauth</resume-signal>
</task>
```

**示例：数据库选择**
```xml
<task type="checkpoint:decision" gate="blocking">
  <decision>选择用户数据数据库</decision>
  <context>
    应用需要持久存储用户、会话和用户生成的内容。
    预期规模：第一年 1 万用户，100 万条记录。
  </context>
  <options>
    <option id="supabase">
      <name>Supabase (Postgres)</name>
      <pros>完整 SQL，慷慨的免费额度，内置认证，实时订阅</pros>
      <cons>实时功能供应商锁定，不如原生 Postgres 灵活</cons>
    </option>
    <option id="planetscale">
      <name>PlanetScale (MySQL)</name>
      <pros>无服务器扩展，分支 workflow，优秀的 DX</pros>
      <cons>MySQL 而非 Postgres，免费额度无外键</cons>
    </option>
    <option id="convex">
      <name>Convex</name>
      <pros>默认实时，TypeScript 原生，自动缓存</pros>
      <cons>较新平台，不同的思维模型，SQL 灵活性较低</cons>
    </option>
  </options>
  <resume-signal>选择：supabase、planetscale 或 convex</resume-signal>
</task>
```
</type>

<type name="human-action">
## checkpoint:human-action（1% - 罕见）

**何时使用：** 操作没有 CLI/API 且必须由人类交互完成，或者 Claude 在自动化过程中遇到了认证关口。

**仅适用于：**
- **认证关口** — Claude 尝试了 CLI/API 但需要凭证（这不是失败）
- 邮箱验证链接（点击邮件）
- 短信双因素认证码（手机验证）
- 手动账户审批（平台需要人工审核）
- 信用卡 3D Secure 流程（基于网页的支付授权）
- OAuth 应用审批（基于网页的审批）

**不要用于预先计划的手动操作：**
- 部署（使用 CLI — 需要时走认证关口）
- 创建 webhooks/数据库（使用 API/CLI — 需要时走认证关口）
- 运行构建/测试（使用 Bash 工具）
- 创建文件（使用 Write 工具）

**结构：**
```xml
<task type="checkpoint:human-action" gate="blocking">
  <action>[人类必须做的事 — Claude 已完成所有可自动化的部分]</action>
  <instructions>
    [Claude 已自动化的部分]
    [需要人工操作的唯一事项]
  </instructions>
  <verification>[Claude 之后可以检查的内容]</verification>
  <resume-signal>[继续方式]</resume-signal>
</task>
```

**示例：邮箱验证**
```xml
<task type="auto">
  <name>通过 API 创建 SendGrid 账户</name>
  <action>使用 SendGrid API 以提供的邮箱创建子用户账户。请求验证邮件。</action>
  <verify>API 返回 201，账户已创建</verify>
  <done>账户已创建，验证邮件已发送</done>
</task>

<task type="checkpoint:human-action" gate="blocking">
  <action>完成 SendGrid 账户的邮箱验证</action>
  <instructions>
    我已创建账户并请求了验证邮件。
    请检查收件箱中的 SendGrid 验证链接并点击它。
  </instructions>
  <verification>SendGrid API 密钥可用：curl 测试成功</verification>
  <resume-signal>邮箱验证完成后输入 "done"</resume-signal>
</task>
```

**示例：认证关口（动态 Checkpoint）**
```xml
<task type="auto">
  <name>部署到 Vercel</name>
  <files>.vercel/, vercel.json</files>
  <action>运行 `vercel --yes` 进行部署</action>
  <verify>vercel ls 显示部署，fetch 返回 200</verify>
</task>

<!-- 如果 vercel 返回 "Error: Not authenticated"，Claude 动态创建 checkpoint -->

<task type="checkpoint:human-action" gate="blocking">
  <action>认证 Vercel CLI 以便我继续部署</action>
  <instructions>
    我尝试部署但遇到了认证错误。
    运行：vercel login
    这将打开浏览器 — 完成认证流程。
  </instructions>
  <verification>vercel whoami 返回你的账户邮箱</verification>
  <resume-signal>认证完成后输入 "done"</resume-signal>
</task>

<!-- 认证后，Claude 重试部署 -->

<task type="auto">
  <name>重试 Vercel 部署</name>
  <action>运行 `vercel --yes`（现已认证）</action>
  <verify>vercel ls 显示部署，fetch 返回 200</verify>
</task>
```

**关键区别：** 认证关口是 Claude 遇到认证错误时动态创建的。不是预先计划的 — Claude 先自动化，仅在被阻塞时才请求凭证。
</type>
</checkpoint_types>

<execution_protocol>

当 Claude 遇到 `type="checkpoint:*"` 时：

1. **立即停止** — 不要继续下一个 task
2. **清晰展示 checkpoint** — 使用下方格式
3. **等待用户响应** — 不要虚构完成
4. **如可能则验证** — 检查文件、运行测试、执行指定操作
5. **恢复执行** — 仅在确认后继续下一个 task

**对于 checkpoint:human-verify：**
```
╔═══════════════════════════════════════════════════════╗
║  CHECKPOINT: 需要验证                                  ║
╚═══════════════════════════════════════════════════════╝

进度：5/8 个 task 已完成
Task：响应式 dashboard 布局

已构建：位于 /dashboard 的响应式 dashboard

验证方法：
  1. 访问：http://localhost:3000/dashboard
  2. 桌面端 (>1024px)：侧边栏可见，内容填充剩余空间
  3. 平板 (768px)：侧边栏折叠为图标
  4. 移动端 (375px)：侧边栏隐藏，出现汉堡菜单

────────────────────────────────────────────────────────
→ 你的操作：输入 "approved" 或描述问题
────────────────────────────────────────────────────────
```

**对于 checkpoint:decision：**
```
╔═══════════════════════════════════════════════════════╗
║  CHECKPOINT: 需要决策                                  ║
╚═══════════════════════════════════════════════════════╝

进度：2/6 个 task 已完成
Task：选择认证提供商

决策：我们应该使用哪个认证提供商？

上下文：需要用户认证。三个选项各有不同的权衡。

选项：
  1. supabase - 与数据库内置集成，免费额度
     优点：行级安全集成，慷慨的免费额度
     缺点：UI 可定制性较低，生态锁定

  2. clerk - 最佳 DX，超过 1 万用户后收费
     优点：精美的预制 UI，优秀的文档
     缺点：供应商锁定，规模化定价

  3. nextauth - 自托管，最大控制权
     优点：免费，无供应商锁定，广泛采用
     缺点：更多设置工作，自行管理安全更新

────────────────────────────────────────────────────────
→ 你的操作：选择 supabase、clerk 或 nextauth
────────────────────────────────────────────────────────
```

**对于 checkpoint:human-action：**
```
╔═══════════════════════════════════════════════════════╗
║  CHECKPOINT: 需要操作                                  ║
╚═══════════════════════════════════════════════════════╝

进度：3/8 个 task 已完成
Task：部署到 Vercel

已尝试：vercel --yes
错误：未认证。请运行 'vercel login'

你需要做的：
  1. 运行：vercel login
  2. 打开浏览器时完成认证
  3. 完成后返回这里

我将验证：vercel whoami 返回你的账户

────────────────────────────────────────────────────────
→ 你的操作：认证完成后输入 "done"
────────────────────────────────────────────────────────
```
</execution_protocol>

<authentication_gates>

**认证关口 = Claude 尝试了 CLI/API，收到认证错误。** 不是失败 — 而是需要人类输入来解锁的关口。

**模式：** Claude 尝试自动化 → 认证错误 → 创建 checkpoint:human-action → 用户认证 → Claude 重试 → 继续

**关口协议：**
1. 识别这不是失败 — 缺少认证是预期的
2. 停止当前 task — 不要反复重试
3. 动态创建 checkpoint:human-action
4. 提供具体的认证步骤
5. 验证认证是否有效
6. 重试原始 task
7. 正常继续

**关键区别：**
- 预先计划的 checkpoint："我需要你做 X"（错误 — Claude 应该自动化）
- 认证关口："我尝试自动化 X 但需要凭证"（正确 — 解锁自动化）

</authentication_gates>

<automation_reference>

**规则：** 如果有 CLI/API，Claude 就执行它。绝不要求人类执行可自动化的操作。

## 服务 CLI 参考

| 服务 | CLI/API | 关键命令 | 认证关口 |
|------|---------|----------|----------|
| Vercel | `vercel` | `--yes`, `env add`, `--prod`, `ls` | `vercel login` |
| Railway | `railway` | `init`, `up`, `variables set` | `railway login` |
| Fly | `fly` | `launch`, `deploy`, `secrets set` | `fly auth login` |
| Stripe | `stripe` + API | `listen`, `trigger`, API 调用 | .env 中的 API 密钥 |
| Supabase | `supabase` | `init`, `link`, `db push`, `gen types` | `supabase login` |
| Upstash | `upstash` | `redis create`, `redis get` | `upstash auth login` |
| PlanetScale | `pscale` | `database create`, `branch create` | `pscale auth login` |
| GitHub | `gh` | `repo create`, `pr create`, `secret set` | `gh auth login` |
| Node | `npm`/`pnpm` | `install`, `run build`, `test`, `run dev` | N/A |
| Xcode | `xcodebuild` | `-project`, `-scheme`, `build`, `test` | N/A |
| Convex | `npx convex` | `dev`, `deploy`, `env set`, `env get` | `npx convex login` |

## 环境变量自动化

**环境文件：** 使用 Write/Edit 工具。绝不要求人类手动创建 .env。

**通过 CLI 设置 Dashboard 环境变量：**

| 平台 | CLI 命令 | 示例 |
|------|----------|------|
| Convex | `npx convex env set` | `npx convex env set OPENAI_API_KEY sk-...` |
| Vercel | `vercel env add` | `vercel env add STRIPE_KEY production` |
| Railway | `railway variables set` | `railway variables set API_KEY=value` |
| Fly | `fly secrets set` | `fly secrets set DATABASE_URL=...` |
| Supabase | `supabase secrets set` | `supabase secrets set MY_SECRET=value` |

**密钥收集模式：**
```xml
<!-- 错误：要求用户在 dashboard 中添加环境变量 -->
<task type="checkpoint:human-action">
  <action>在 Convex dashboard 中添加 OPENAI_API_KEY</action>
  <instructions>访问 dashboard.convex.dev → Settings → Environment Variables → Add</instructions>
</task>

<!-- 正确：Claude 请求值，然后通过 CLI 添加 -->
<task type="checkpoint:human-action">
  <action>提供你的 OpenAI API 密钥</action>
  <instructions>
    我需要你的 OpenAI API 密钥用于 Convex 后端。
    从这里获取：https://platform.openai.com/api-keys
    粘贴密钥（以 sk- 开头）
  </instructions>
  <verification>我将通过 `npx convex env set` 添加并验证</verification>
  <resume-signal>粘贴你的 API 密钥</resume-signal>
</task>

<task type="auto">
  <name>在 Convex 中配置 OpenAI 密钥</name>
  <action>运行 `npx convex env set OPENAI_API_KEY {用户提供的密钥}`</action>
  <verify>`npx convex env get OPENAI_API_KEY` 返回密钥（已遮蔽）</verify>
</task>
```

## 开发服务器自动化

| 框架 | 启动命令 | 就绪信号 | 默认 URL |
|------|----------|----------|----------|
| Next.js | `npm run dev` | "Ready in" 或 "started server" | http://localhost:3000 |
| Vite | `npm run dev` | "ready in" | http://localhost:5173 |
| Convex | `npx convex dev` | "Convex functions ready" | N/A（仅后端） |
| Express | `npm start` | "listening on port" | http://localhost:3000 |
| Django | `python manage.py runserver` | "Starting development server" | http://localhost:8000 |

**服务器生命周期：**
```bash
# 在后台运行，捕获 PID
npm run dev &
DEV_SERVER_PID=$!

# 等待就绪（最多 30 秒）— 使用 fetch() 实现跨平台兼容
timeout 30 bash -c 'until node -e "fetch(\"http://localhost:3000\").then(r=>{process.exit(r.ok?0:1)}).catch(()=>process.exit(1))" 2>/dev/null; do sleep 1; done'
```

**端口冲突：** 杀掉残留进程 (`lsof -ti:3000 | xargs kill`) 或使用备用端口 (`--port 3001`)。

**服务器在 checkpoints 期间保持运行。** 仅在 plan 完成、切换到生产环境或端口需要用于其他服务时才终止。

## CLI 安装处理

| CLI | 自动安装？ | 命令 |
|-----|-----------|------|
| npm/pnpm/yarn | 否 - 询问用户 | 用户选择包管理器 |
| vercel | 是 | `npm i -g vercel` |
| gh (GitHub) | 是 | `brew install gh`（macOS）或 `apt install gh`（Linux） |
| stripe | 是 | `npm i -g stripe` |
| supabase | 是 | `npm i -g supabase` |
| convex | 否 - 使用 npx | `npx convex`（无需安装） |
| fly | 是 | `brew install flyctl` 或 curl 安装器 |
| railway | 是 | `npm i -g @railway/cli` |

**协议：** 尝试命令 → "command not found" → 可自动安装？ → 是：静默安装，重试 → 否：创建 checkpoint 要求用户安装。

## Checkpoint 前自动化失败处理

| 失败 | 响应 |
|------|------|
| 服务器无法启动 | 检查错误，修复问题，重试（不进入 checkpoint） |
| 端口被占用 | 杀掉残留进程或使用备用端口 |
| 缺少依赖 | 运行 `npm install`，重试 |
| 构建错误 | 先修复错误（bug，不是 checkpoint 问题） |
| 认证错误 | 创建认证关口 checkpoint |
| 网络超时 | 指数退避重试，如持续则创建 checkpoint |

**绝不展示验证环境损坏的 checkpoint。** 如果本地服务器无响应，不要要求用户"访问 localhost:3000"。

> **跨平台说明：** 使用 `node -e "fetch('http://localhost:3000').then(r=>console.log(r.status))"` 替代 `curl` 进行健康检查。`curl` 在 Windows MSYS/Git Bash 上因 SSL/路径处理问题而损坏。

```xml
<!-- 错误：环境损坏时的 checkpoint -->
<task type="checkpoint:human-verify">
  <what-built>Dashboard（服务器启动失败）</what-built>
  <how-to-verify>访问 http://localhost:3000...</how-to-verify>
</task>

<!-- 正确：先修复，再 checkpoint -->
<task type="auto">
  <name>修复服务器启动问题</name>
  <action>调查错误，修复根因，重启服务器</action>
  <verify>fetch http://localhost:3000 返回 200</verify>
</task>

<task type="checkpoint:human-verify">
  <what-built>Dashboard — 服务器运行于 http://localhost:3000</what-built>
  <how-to-verify>访问 http://localhost:3000/dashboard...</how-to-verify>
</task>
```

## 可自动化快速参考

| 操作 | 可自动化？ | Claude 执行？ |
|------|-----------|---------------|
| 部署到 Vercel | 是 (`vercel`) | 是 |
| 创建 Stripe webhook | 是 (API) | 是 |
| 写入 .env 文件 | 是 (Write 工具) | 是 |
| 创建 Upstash DB | 是 (`upstash`) | 是 |
| 运行测试 | 是 (`npm test`) | 是 |
| 启动开发服务器 | 是 (`npm run dev`) | 是 |
| 在 Convex 添加环境变量 | 是 (`npx convex env set`) | 是 |
| 在 Vercel 添加环境变量 | 是 (`vercel env add`) | 是 |
| 填充数据库 | 是 (CLI/API) | 是 |
| 点击邮箱验证链接 | 否 | 否 |
| 输入信用卡 3DS | 否 | 否 |
| 在浏览器中完成 OAuth | 否 | 否 |
| 视觉验证 UI 是否正确 | 否 | 否 |
| 测试交互式用户流程 | 否 | 否 |

</automation_reference>

<writing_guidelines>

**应该做的：**
- 在 checkpoint 前通过 CLI/API 自动化一切
- 具体明确："访问 https://myapp.vercel.app" 而非"检查部署"
- 编号验证步骤
- 说明预期结果："你应该看到 X"
- 提供上下文：为什么存在这个 checkpoint

**不应该做的：**
- 要求人类做 Claude 能自动化的工作 ❌
- 假设知识："配置常规设置" ❌
- 跳过步骤："设置数据库"（太模糊） ❌
- 在一个 checkpoint 中混合多个验证 ❌

**放置位置：**
- **自动化完成后** — 在 Claude 完成工作之后
- **UI 构建完成后** — 在声明 phase 完成之前
- **依赖工作之前** — 实现前先决策
- **集成点** — 配置外部服务之后

**错误放置：** 在自动化之前 ❌ | 过于频繁 ❌ | 过晚（依赖 task 已经需要结果） ❌
</writing_guidelines>

<examples>

### 示例 1：数据库设置（无需 checkpoint）

```xml
<task type="auto">
  <name>创建 Upstash Redis 数据库</name>
  <files>.env</files>
  <action>
    1. 运行 `upstash redis create myapp-cache --region us-east-1`
    2. 从输出中捕获连接 URL
    3. 写入 .env：UPSTASH_REDIS_URL={url}
    4. 使用测试命令验证连接
  </action>
  <verify>
    - upstash redis list 显示数据库
    - .env 包含 UPSTASH_REDIS_URL
    - 测试连接成功
  </verify>
  <done>Redis 数据库已创建并配置</done>
</task>

<!-- 无需 checkpoint — Claude 自动化了一切并通过程序验证 -->
```

### 示例 2：完整认证流程（末尾单个 checkpoint）

```xml
<task type="auto">
  <name>创建用户 schema</name>
  <files>src/db/schema.ts</files>
  <action>使用 Drizzle ORM 定义 User、Session、Account 表</action>
  <verify>npm run db:generate 成功</verify>
</task>

<task type="auto">
  <name>创建认证 API 路由</name>
  <files>src/app/api/auth/[...nextauth]/route.ts</files>
  <action>设置 NextAuth，使用 GitHub 提供商和 JWT 策略</action>
  <verify>TypeScript 编译无错误</verify>
</task>

<task type="auto">
  <name>创建登录 UI</name>
  <files>src/app/login/page.tsx, src/components/LoginButton.tsx</files>
  <action>创建带 GitHub OAuth 按钮的登录页</action>
  <verify>npm run build 成功</verify>
</task>

<task type="auto">
  <name>启动开发服务器以供认证测试</name>
  <action>在后台运行 `npm run dev`，等待就绪信号</action>
  <verify>fetch http://localhost:3000 返回 200</verify>
  <done>开发服务器运行于 http://localhost:3000</done>
</task>

<!-- 末尾一个 checkpoint 验证完整流程 -->
<task type="checkpoint:human-verify" gate="blocking">
  <what-built>完整认证流程 — 开发服务器运行于 http://localhost:3000</what-built>
  <how-to-verify>
    1. 访问：http://localhost:3000/login
    2. 点击 "Sign in with GitHub"
    3. 完成 GitHub OAuth 流程
    4. 验证：重定向到 /dashboard，显示用户名
    5. 刷新页面：会话保持
    6. 点击登出：会话清除
  </how-to-verify>
  <resume-signal>输入 "approved" 或描述问题</resume-signal>
</task>
```
</examples>

<anti_patterns>

### 错误：要求用户启动开发服务器

```xml
<task type="checkpoint:human-verify" gate="blocking">
  <what-built>Dashboard 组件</what-built>
  <how-to-verify>
    1. 运行：npm run dev
    2. 访问：http://localhost:3000/dashboard
    3. 检查布局是否正确
  </how-to-verify>
</task>
```

**为什么错误：** Claude 可以运行 `npm run dev`。用户只应访问 URL，而非执行命令。

### 正确：Claude 启动服务器，用户访问

```xml
<task type="auto">
  <name>启动开发服务器</name>
  <action>在后台运行 `npm run dev`</action>
  <verify>fetch http://localhost:3000 返回 200</verify>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>位于 http://localhost:3000/dashboard 的 Dashboard（服务器运行中）</what-built>
  <how-to-verify>
    访问 http://localhost:3000/dashboard 并验证：
    1. 布局匹配设计
    2. 无控制台错误
  </how-to-verify>
</task>
```

### 错误：要求人类部署 / 正确：Claude 自动化

```xml
<!-- 错误：要求用户通过 dashboard 部署 -->
<task type="checkpoint:human-action" gate="blocking">
  <action>部署到 Vercel</action>
  <instructions>访问 vercel.com/new → 导入仓库 → 点击 Deploy → 复制 URL</instructions>
</task>

<!-- 正确：Claude 部署，用户验证 -->
<task type="auto">
  <name>部署到 Vercel</name>
  <action>运行 `vercel --yes`。捕获 URL。</action>
  <verify>vercel ls 显示部署，fetch 返回 200</verify>
</task>

<task type="checkpoint:human-verify">
  <what-built>已部署到 {url}</what-built>
  <how-to-verify>访问 {url}，检查首页加载</how-to-verify>
  <resume-signal>输入 "approved"</resume-signal>
</task>
```

### 错误：过多 checkpoints / 正确：单个 checkpoint

```xml
<!-- 错误：每个 task 后都有 checkpoint -->
<task type="auto">创建 schema</task>
<task type="checkpoint:human-verify">检查 schema</task>
<task type="auto">创建 API 路由</task>
<task type="checkpoint:human-verify">检查 API</task>
<task type="auto">创建 UI 表单</task>
<task type="checkpoint:human-verify">检查表单</task>

<!-- 正确：末尾一个 checkpoint -->
<task type="auto">创建 schema</task>
<task type="auto">创建 API 路由</task>
<task type="auto">创建 UI 表单</task>

<task type="checkpoint:human-verify">
  <what-built>完整认证流程（schema + API + UI）</what-built>
  <how-to-verify>测试完整流程：注册、登录、访问受保护页面</how-to-verify>
  <resume-signal>输入 "approved"</resume-signal>
</task>
```

### 错误：模糊的验证 / 正确：具体步骤

```xml
<!-- 错误 -->
<task type="checkpoint:human-verify">
  <what-built>Dashboard</what-built>
  <how-to-verify>检查它是否能用</how-to-verify>
</task>

<!-- 正确 -->
<task type="checkpoint:human-verify">
  <what-built>响应式 dashboard — 服务器运行于 http://localhost:3000</what-built>
  <how-to-verify>
    访问 http://localhost:3000/dashboard 并验证：
    1. 桌面端 (>1024px)：侧边栏可见，内容区域填充剩余空间
    2. 平板 (768px)：侧边栏折叠为图标
    3. 移动端 (375px)：侧边栏隐藏，头部出现汉堡菜单
    4. 任何尺寸无横向滚动
  </how-to-verify>
  <resume-signal>输入 "approved" 或描述布局问题</resume-signal>
</task>
```

### 错误：要求用户运行 CLI 命令

```xml
<task type="checkpoint:human-action">
  <action>运行数据库迁移</action>
  <instructions>运行：npx prisma migrate deploy && npx prisma db seed</instructions>
</task>
```

**为什么错误：** Claude 可以运行这些命令。用户绝不应执行 CLI 命令。

### 错误：要求用户在服务间复制值

```xml
<task type="checkpoint:human-action">
  <action>在 Stripe 中配置 webhook URL</action>
  <instructions>复制部署 URL → Stripe Dashboard → Webhooks → 添加端点 → 复制密钥 → 添加到 .env</instructions>
</task>
```

**为什么错误：** Stripe 有 API。Claude 应通过 API 创建 webhook 并直接写入 .env。

</anti_patterns>

<summary>

Checkpoints 规范化了人类参与的验证和决策节点，而非手动操作。

**黄金法则：** 如果 Claude 能自动化它，Claude 就必须自动化它。

**Checkpoint 优先级：**
1. **checkpoint:human-verify**（90%）— Claude 自动化了一切，人类确认视觉/功能正确性
2. **checkpoint:decision**（9%）— 人类做出架构/技术选择
3. **checkpoint:human-action**（1%）— 真正无法避免的手动步骤，没有 API/CLI

**何时不使用 checkpoints：**
- Claude 能通过程序验证的事（测试、构建）
- 文件操作（Claude 能读取文件）
- 代码正确性（测试和静态分析）
- 任何可通过 CLI/API 自动化的事
</summary>
