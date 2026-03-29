# 架构模板

用于 `.planning/codebase/ARCHITECTURE.md` 的模板 — 捕获概念性的代码组织。

**目的：** 记录代码在概念层面的组织方式。补充 STRUCTURE.md（后者显示物理文件位置）。

---

## 文件模板

```markdown
# 架构

**分析日期：** [YYYY-MM-DD]

## 模式概述

**总体：** [模式名称：例如 "单体 CLI"、"Serverless API"、"全栈 MVC"]

**关键特征：**
- [特征 1：例如 "单一可执行文件"]
- [特征 2：例如 "无状态请求处理"]
- [特征 3：例如 "事件驱动"]

## 分层

[描述概念层及其职责]

**[层名称]：**
- 目的：[此层做什么]
- 包含：[代码类型：例如 "路由处理器"、"业务逻辑"]
- 依赖于：[它使用什么：例如 "仅数据层"]
- 被使用：[什么使用它：例如 "API 路由"]

**[层名称]：**
- 目的：[此层做什么]
- 包含：[代码类型]
- 依赖于：[它使用什么]
- 被使用：[什么使用它]

## 数据流

[描述典型的请求/执行生命周期]

**[流名称]（例如 "HTTP 请求"、"CLI 命令"、"事件处理"）：**

1. [入口点：例如 "用户运行命令"]
2. [处理步骤：例如 "Router 匹配路径"]
3. [处理步骤：例如 "Controller 验证输入"]
4. [处理步骤：例如 "Service 执行逻辑"]
5. [输出：例如 "返回响应"]

**状态管理：**
- [状态如何处理：例如 "无状态 - 无持久状态"、"每次请求的数据库"、"内存缓存"]

## 关键抽象

[整个 codebase 使用的核心概念/模式]

**[抽象名称]：**
- 目的：[它代表什么]
- 示例：[例如 "UserService, ProjectService"]
- 模式：[例如 "Singleton"、"Factory"、"Repository"]

**[抽象名称]：**
- 目的：[它代表什么]
- 示例：[具体示例]
- 模式：[使用的模式]

## 入口点

[执行开始的地方]

**[入口点]：**
- 位置：[简述：例如 "src/index.ts"、"API Gateway 触发"]
- 触发：[什么调用它：例如 "CLI 调用"、"HTTP 请求"]
- 职责：[它做什么：例如 "解析参数、路由到命令"]

## 错误处理

**策略：** [错误如何处理：例如 "异常冒泡到顶层处理器"、"每路由错误中间件"]

**模式：**
- [模式：例如 "在 controller 层 try/catch"]
- [模式：例如 "向用户返回错误码"]

## 横切关注点

[影响多个层的方面]

**日志：**
- [方法：例如 "Winston logger，每次请求注入"]

**验证：**
- [方法：例如 "在 API 边界使用 Zod schemas"]

**认证：**
- [方法：例如 "在受保护路由使用 JWT middleware"]

---
*架构分析：[date]*
*主要模式变更时更新*
```

<good_examples>
```markdown
# 架构

**分析日期：** 2025-01-20

## 模式概述

**总体：** 带插件系统的 CLI 应用

**关键特征：**
- 带子命令的单一可执行文件
- 基于插件的可扩展性
- 基于文件的状态（无数据库）
- 同步执行模型

## 分层

**Command 层：**
- 目的：解析用户输入并路由到相应处理器
- 包含：命令定义、参数解析、帮助文本
- 位置：`src/commands/*.ts`
- 依赖于：Service 层的业务逻辑
- 被使用：CLI 入口点（`src/index.ts`）

**Service 层：**
- 目的：核心业务逻辑
- 包含：FileService, TemplateService, InstallService
- 位置：`src/services/*.ts`
- 依赖于：文件系统工具、外部工具
- 被使用：Command handlers

**Utility 层：**
- 目的：共享 helpers 和抽象
- 包含：文件 I/O 封装、路径解析、字符串格式化
- 位置：`src/utils/*.ts`
- 仅依赖于：Node.js 内置模块
- 被使用：Service 层

## 数据流

**CLI 命令执行：**

1. 用户运行：`gsd new-project`
2. Commander 解析参数和标志
3. 调用 Command handler（`src/commands/new-project.ts`）
4. Handler 调用 service 方法（`src/services/project.ts` → `create()`）
5. Service 读取模板、处理文件、写入输出
6. 结果记录到控制台
7. 进程以状态码退出

**状态管理：**
- 基于文件：所有状态位于 `.planning/` 目录中
- 无持久的内存状态
- 每次命令执行独立

## 关键抽象

**Service：**
- 目的：封装某领域的业务逻辑
- 示例：`src/services/file.ts`、`src/services/template.ts`、`src/services/project.ts`
- 模式：类 Singleton（作为模块导入，不实例化）

**Command：**
- 目的：CLI 命令定义
- 示例：`src/commands/new-project.ts`、`src/commands/plan-phase.ts`
- 模式：Commander.js 命令注册

**Template：**
- 目的：可复用的文档结构
- 示例：PROJECT.md, PLAN.md 模板
- 模式：带替换变量的 Markdown 文件

## 入口点

**CLI 入口：**
- 位置：`src/index.ts`
- 触发：用户运行 `gsd <command>`
- 职责：注册命令、解析参数、显示帮助

**Commands：**
- 位置：`src/commands/*.ts`
- 触发：CLI 匹配的命令
- 职责：验证输入、调用 services、格式化输出

## 错误处理

**策略：** 抛出异常，在 command 级别捕获，记录并退出

**模式：**
- Services 抛出带描述性消息的 Error
- Command handlers 捕获，记录错误到 stderr，exit(1)
- 执行前验证错误（快速失败）

## 横切关注点

**日志：**
- 正常输出用 console.log
- 错误用 console.error
- 彩色输出用 Chalk

**验证：**
- 配置文件解析用 Zod schemas
- Command handlers 中手动验证
- 无效输入快速失败

**文件操作：**
- FileService 封装 fs-extra
- 所有路径在操作前验证
- 原子写入（临时文件 + 重命名）

---
*架构分析：2025-01-20*
*主要模式变更时更新*
```
</good_examples>

<guidelines>
**ARCHITECTURE.md 中包含什么：**
- 总体架构模式（单体、微服务、分层等）
- 概念层及其关系
- 数据流/请求生命周期
- 关键抽象和模式
- 入口点
- 错误处理策略
- 横切关注点（日志、auth、验证）

**不包含：**
- 详尽的文件列表（那是 STRUCTURE.md）
- 技术选择（那是 STACK.md）
- 逐行代码讲解（推迟到代码阅读）
- 特定功能的实现细节

**文件路径是受欢迎的：**
包含文件路径作为抽象的具体示例。使用反引号格式：`src/services/user.ts`。这使架构文档在 planning 时对 Claude 可操作。

**填充此模板时：**
- 读取主要入口点（index、server、main）
- 通过读取 imports/dependencies 识别分层
- 跟踪典型的请求/命令执行
- 注意重复出现的模式（services、controllers、repositories）
- 保持描述为概念性的，而非机械性的

**在 phase planning 时有用：**
- 添加新功能（它适合哪个分层？）
- 重构（理解当前模式）
- 识别在哪里添加代码（哪个分层处理 X？）
- 理解组件之间的依赖
</guidelines>
