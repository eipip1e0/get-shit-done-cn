# 外部集成模板

用于 `.planning/codebase/INTEGRATIONS.md` 的模板 — 捕获外部服务依赖。

**目的：** 记录此外部系统与之通信的内容。聚焦于 "我们依赖的代码之外的东西"。

---

## 文件模板

```markdown
# 外部集成

**分析日期：** [YYYY-MM-DD]

## APIs 和外部服务

**支付处理：**
- [服务] - [用途：例如 "订阅计费、一次性支付"]
  - SDK/客户端：[例如 "stripe npm 包 v14.x"]
  - 认证：[例如 "STRIPE_SECRET_KEY 环境变量中的 API key"]
  - 使用的 endpoints：[例如 "checkout sessions、webhooks"]

**邮件/短信：**
- [服务] - [用途：例如 "事务性邮件"]
  - SDK/客户端：[例如 "sendgrid/mail v8.x"]
  - 认证：[例如 "SENDGRID_API_KEY 环境变量中的 API key"]
  - 模板：[例如 "在 SendGrid dashboard 中管理"]

**外部 APIs：**
- [服务] - [用途]
  - 集成方法：[例如 "REST API via fetch"、"GraphQL 客户端"]
  - 认证：[例如 "AUTH_TOKEN 环境变量中的 OAuth2 token"]
  - 速率限制：[如适用]

## 数据存储

**数据库：**
- [类型/提供商] - [例如 "Supabase 上的 PostgreSQL"]
  - 连接：[例如 "通过 DATABASE_URL 环境变量"]
  - 客户端：[例如 "Prisma ORM v5.x"]
  - 迁移：[例如 "migrations/ 中的 prisma migrate"]

**文件存储：**
- [服务] - [例如 "AWS S3 用于用户上传"]
  - SDK/客户端：[例如 "@aws-sdk/client-s3"]
  - 认证：[例如 "AWS_* 环境变量中的 IAM 凭证"]
  - Buckets：[例如 "prod-uploads、dev-uploads"]

**缓存：**
- [服务] - [例如 "Redis 用于会话存储"]
  - 连接：[例如 "REDIS_URL 环境变量"]
  - 客户端：[例如 "ioredis v5.x"]

## 认证和身份

**认证提供商：**
- [服务] - [例如 "Supabase Auth"、"Auth0"、"自定义 JWT"]
  - 实现：[例如 "Supabase 客户端 SDK"]
  - Token 存储：[例如 "httpOnly cookies"、"localStorage"]
  - 会话管理：[例如 "JWT refresh tokens"]

**OAuth 集成：**
- [提供商] - [例如 "Google OAuth 登录"]
  - 凭证：[例如 "GOOGLE_CLIENT_ID、GOOGLE_CLIENT_SECRET"]
  - 范围：[例如 "email、profile"]

## 监控和可观测性

**错误追踪：**
- [服务] - [例如 "Sentry"]
  - DSN：[例如 "SENTRY_DSN 环境变量"]
  - 发布追踪：[例如 "通过 SENTRY_RELEASE"]

**分析：**
- [服务] - [例如 "Mixpanel 用于产品分析"]
  - Token：[例如 "MIXPANEL_TOKEN 环境变量"]
  - 追踪的事件：[例如 "用户操作、页面浏览"]

**日志：**
- [服务] - [例如 "CloudWatch"、"Datadog"、"无（仅 stdout）"]
  - 集成：[例如 "AWS Lambda 内置"]

## CI/CD 和部署

**托管：**
- [平台] - [例如 "Vercel"、"AWS Lambda"、"Docker on ECS"]
  - 部署：[例如 "main 分支推送时自动部署"]
  - 环境变量：[例如 "在 Vercel dashboard 中配置"]

**CI 流水线：**
- [服务] - [例如 "GitHub Actions"]
  - Workflows：[例如 "test.yml、deploy.yml"]
  - Secrets：[例如 "存储在 GitHub repo secrets 中"]

## 环境配置

**开发：**
- 必需的环境变量：[列出关键变量]
- Secrets 位置：[例如 ".env.local（gitignored）"、"1Password vault"]
- Mock/stub 服务：[例如 "Stripe 测试模式"、"本地 PostgreSQL"]

**预发布：**
- 环境特定差异：[例如 "使用预发布 Stripe 账户"]
- 数据：[例如 "独立的预发布数据库"]

**生产：**
- Secrets 管理：[例如 "Vercel 环境变量"]
- 故障转移/冗余：[例如 "多区域 DB 复制"]

## Webhooks 和回调

**传入：**
- [服务] - [Endpoint：例如 "/api/webhooks/stripe"]
  - 验证：[例如 "通过 stripe.webhooks.constructEvent 进行签名验证"]
  - 事件：[例如 "payment_intent.succeeded、customer.subscription.updated"]

**传出：**
- [服务] - [什么触发它]
  - Endpoint：[例如 "用户注册时外部 CRM webhook"]
  - 重试逻辑：[如适用]

---
*集成审计：[date]*
*添加/移除外部服务时更新*
```

<guidelines>
**INTEGRATIONS.md 中包含什么：**
- 代码与之通信的外部服务
- 认证模式（secrets 存放位置，不是 secrets 本身）
- 使用的 SDKs 和客户端库
- 环境变量名称（不是值）
- Webhook endpoints 和验证方法
- 数据库连接模式
- 文件存储位置
- 监控和日志服务

**不包含：**
- 实际的 API keys 或 secrets（绝不写这些）
- 内部架构（那是 ARCHITECTURE.md）
- 代码模式（那是 PATTERNS.md）
- 技术选择（那是 STACK.md）
- 性能问题（那是 CONCERNS.md）

**填充此模板时：**
- 检查 .env.example 或 .env.template 获取必需的环境变量
- 查找 SDK 导入（stripe、@sendgrid/mail 等）
- 检查路由/endpoints 中的 webhook handlers
- 注意 secrets 管理位置（不是 secrets 本身）
- 记录环境特定差异（dev/staging/prod）
- 包含每个服务的认证模式

**在 phase planning 时有用：**
- 添加新的外部服务集成
- 调试认证问题
- 理解应用外部的数据流
- 设置新环境
- 审计第三方依赖
- 规划服务中断或迁移

**安全注意事项：**
记录 secrets 存放位置（环境变量、Vercel dashboard、1Password），绝不记录 secrets 内容。
</guidelines>
