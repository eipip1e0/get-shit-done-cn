# User Setup 模板

用于 `.planning/phases/XX-name/{phase}-USER-SETUP.md` 的模板 — Claude 无法自动化的人工必需配置。

**目的：** 记录字面上需要人工操作的设置任务 — 账户创建、dashboard 配置、密钥获取。Claude 自动化一切可能的内容；此文件仅捕获剩余部分。

---

## 文件模板

```markdown
# Phase {X}：需要 User Setup

**生成时间：** [YYYY-MM-DD]
**Phase：** {phase-name}
**状态：** 未完成

完成这些项目以使集成正常工作。Claude 自动化了所有可能的内容；这些项目需要人工访问外部 dashboards/accounts。

## 环境变量

| 状态 | 变量 | 来源 | 添加到 |
|------|------|------|--------|
| [ ] | `ENV_VAR_NAME` | [服务 Dashboard → 路径 → 到 → 值] | `.env.local` |
| [ ] | `ANOTHER_VAR` | [服务 Dashboard → 路径 → 到 → 值] | `.env.local` |

## 账户设置

[仅在需要创建新账户时]

- [ ] **创建 [Service] 账户**
  - URL：[注册 URL]
  - 如果已有账户则跳过

## Dashboard 配置

[仅在需要 dashboard 配置时]

- [ ] **[配置任务]**
  - 位置：[Service Dashboard → 路径 → 到 → 设置]
  - 设置为：[所需值或配置]
  - 备注：[任何重要细节]

## 验证

完成设置后，用以下命令验证：

```bash
# [验证命令]
```

预期结果：
- [成功的样子]

---

**所有项目完成后：** 将文件顶部的状态标记为 "Complete"。
```

---

## 何时生成

当 plan frontmatter 包含 `user_setup` 字段时生成 `{phase}-USER-SETUP.md`。

**触发条件：** PLAN.md frontmatter 中存在 `user_setup` 且有项目。

**位置：** 与 PLAN.md 和 SUMMARY.md 在同一目录。

**时间：** 在 execute-plan.md 中 tasks 完成后、SUMMARY.md 创建前生成。

---

## Frontmatter Schema

在 PLAN.md 中，`user_setup` 声明人工必需的配置：

```yaml
user_setup:
  - service: stripe
    why: "支付处理需要 API 密钥"
    env_vars:
      - name: STRIPE_SECRET_KEY
        source: "Stripe Dashboard → Developers → API keys → Secret key"
      - name: STRIPE_WEBHOOK_SECRET
        source: "Stripe Dashboard → Developers → Webhooks → Signing secret"
    dashboard_config:
      - task: "创建 webhook endpoint"
        location: "Stripe Dashboard → Developers → Webhooks → Add endpoint"
        details: "URL: https://[your-domain]/api/webhooks/stripe, Events: checkout.session.completed, customer.subscription.*"
    local_dev:
      - "运行：stripe listen --forward-to localhost:3000/api/webhooks/stripe"
      - "使用 CLI 输出中的 webhook secret 进行本地测试"
```

---

## 自动化优先规则

**USER-SETUP.md 仅包含 Claude 字面无法完成的内容。**

| Claude 可以做（不在 USER-SETUP 中） | Claude 无法做（→ USER-SETUP） |
|------------------------------------|------------------------------|
| `npm install stripe` | 创建 Stripe 账户 |
| 编写 webhook handler 代码 | 从 dashboard 获取 API 密钥 |
| 创建 `.env.local` 文件结构 | 复制实际密钥值 |
| 运行 `stripe listen` | 认证 Stripe CLI（浏览器 OAuth） |
| 配置 package.json | 访问外部服务 dashboards |
| 编写任何代码 | 从第三方系统获取密钥 |

**判断标准：** "这需要人工在浏览器中操作，访问 Claude 没有凭据的账户吗？"
- 是 → USER-SETUP.md
- 否 → Claude 自动完成

---

## 服务特定示例

<stripe_example>
```markdown
# Phase 10：需要 User Setup

**生成时间：** 2025-01-14
**Phase：** 10-monetization
**状态：** 未完成

完成这些项目以使 Stripe 集成正常工作。

## 环境变量

| 状态 | 变量 | 来源 | 添加到 |
|------|------|------|--------|
| [ ] | `STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API keys → Secret key | `.env.local` |
| [ ] | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe Dashboard → Developers → API keys → Publishable key | `.env.local` |
| [ ] | `STRIPE_WEBHOOK_SECRET` | Stripe Dashboard → Developers → Webhooks → [endpoint] → Signing secret | `.env.local` |

## 账户设置

- [ ] **创建 Stripe 账户**（如需要）
  - URL：https://dashboard.stripe.com/register
  - 如果已有 Stripe 账户则跳过

## Dashboard 配置

- [ ] **创建 webhook endpoint**
  - 位置：Stripe Dashboard → Developers → Webhooks → Add endpoint
  - Endpoint URL：`https://[your-domain]/api/webhooks/stripe`
  - 要发送的事件：
    - `checkout.session.completed`
    - `customer.subscription.created`
    - `customer.subscription.updated`
    - `customer.subscription.deleted`

- [ ] **创建产品和价格**（如使用订阅层级）
  - 位置：Stripe Dashboard → Products → Add product
  - 创建每个订阅层级
  - 将 Price IDs 复制到：
    - `STRIPE_STARTER_PRICE_ID`
    - `STRIPE_PRO_PRICE_ID`

## 本地开发

本地 webhook 测试：
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
使用 CLI 输出中的 webhook signing secret（以 `whsec_` 开头）。

## 验证

完成设置后：

```bash
# 检查环境变量是否设置
grep STRIPE .env.local

# 验证构建通过
npm run build

# 测试 webhook endpoint（应返回 400 bad signature，而非 500 崩溃）
curl -X POST http://localhost:3000/api/webhooks/stripe \
  -H "Content-Type: application/json" \
  -d '{}'
```

预期：构建通过，webhook 返回 400（签名验证正常工作）。

---

**所有项目完成后：** 将文件顶部的状态标记为 "Complete"。
```
</stripe_example>

<supabase_example>
```markdown
# Phase 2：需要 User Setup

**生成时间：** 2025-01-14
**Phase：** 02-authentication
**状态：** 未完成

完成这些项目以使 Supabase Auth 正常工作。

## 环境变量

| 状态 | 变量 | 来源 | 添加到 |
|------|------|------|--------|
| [ ] | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Settings → API → Project URL | `.env.local` |
| [ ] | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API → anon public | `.env.local` |
| [ ] | `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Settings → API → service_role | `.env.local` |

## 账户设置

- [ ] **创建 Supabase 项目**
  - URL：https://supabase.com/dashboard/new
  - 如果此应用已有项目则跳过

## Dashboard 配置

- [ ] **启用 Email Auth**
  - 位置：Supabase Dashboard → Authentication → Providers
  - 启用：Email provider
  - 配置：确认邮箱（根据偏好开关）

- [ ] **配置 OAuth 提供商**（如使用社交登录）
  - 位置：Supabase Dashboard → Authentication → Providers
  - Google：从 Google Cloud Console 添加 Client ID 和 Secret
  - GitHub：从 GitHub OAuth Apps 添加 Client ID 和 Secret

## 验证

完成设置后：

```bash
# 检查环境变量
grep SUPABASE .env.local

# 验证连接（在项目目录中运行）
npx supabase status
```

---

**所有项目完成后：** 将文件顶部的状态标记为 "Complete"。
```
</supabase_example>

<sendgrid_example>
```markdown
# Phase 5：需要 User Setup

**生成时间：** 2025-01-14
**Phase：** 05-notifications
**状态：** 未完成

完成这些项目以使 SendGrid 邮件正常工作。

## 环境变量

| 状态 | 变量 | 来源 | 添加到 |
|------|------|------|--------|
| [ ] | `SENDGRID_API_KEY` | SendGrid Dashboard → Settings → API Keys → Create API Key | `.env.local` |
| [ ] | `SENDGRID_FROM_EMAIL` | 你已验证的发件人邮箱地址 | `.env.local` |

## 账户设置

- [ ] **创建 SendGrid 账户**
  - URL：https://signup.sendgrid.com/
  - 如果已有账户则跳过

## Dashboard 配置

- [ ] **验证发件人身份**
  - 位置：SendGrid Dashboard → Settings → Sender Authentication
  - 选项 1：单个发件人验证（快速，适用于开发）
  - 选项 2：域名认证（生产环境）

- [ ] **创建 API Key**
  - 位置：SendGrid Dashboard → Settings → API Keys → Create API Key
  - 权限：Restricted Access → Mail Send (Full Access)
  - 立即复制密钥（仅显示一次）

## 验证

完成设置后：

```bash
# 检查环境变量
grep SENDGRID .env.local

# 测试邮件发送（替换为你的测试邮箱）
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"to": "your@email.com"}'
```

---

**所有项目完成后：** 将文件顶部的状态标记为 "Complete"。
```
</sendgrid_example>

---

## 指南

**绝不包含：** 实际密钥值。Claude 可以自动化的步骤（包安装、代码变更）。

**命名：** `{phase}-USER-SETUP.md` 匹配 phase 编号模式。
**状态追踪：** 用户勾选复选框并在完成时更新状态行。
**可搜索性：** `grep -r "USER-SETUP" .planning/` 查找所有有用户需求的 phases。
