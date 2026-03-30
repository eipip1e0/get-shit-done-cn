# 验证模式

如何验证不同类型的产物是真正的实现，而非桩代码或占位符。

<core_principle>
**存在 != 实现**

文件存在不代表功能可用。验证必须检查：
1. **存在** — 文件在预期路径
2. **有实质内容** — 内容是真正的实现，非占位符
3. **已连接** — 与系统的其余部分关联
4. **可运行** — 调用时确实能工作

级别 1-3 可以通过程序检查。级别 4 通常需要人类验证。
</core_principle>

<stub_detection>

## 通用桩代码模式

这些模式表示无论文件类型都是占位代码：

**基于注释的桩代码：**
```bash
# 桩代码注释的 Grep 模式
grep -E "(TODO|FIXME|XXX|HACK|PLACEHOLDER)" "$file"
grep -E "implement|add later|coming soon|will be" "$file" -i
grep -E "// \.\.\.|/\* \.\.\. \*/|# \.\.\." "$file"
```

**输出中的占位文本：**
```bash
# UI 占位符模式
grep -E "placeholder|lorem ipsum|coming soon|under construction" "$file" -i
grep -E "sample|example|test data|dummy" "$file" -i
grep -E "\[.*\]|<.*>|\{.*\}" "$file"  # 模板括号残留
```

**空实现或微不足道的实现：**
```bash
# 什么都不做的函数
grep -E "return null|return undefined|return \{\}|return \[\]" "$file"
grep -E "pass$|\.\.\.|\bnothing\b" "$file"
grep -E "console\.(log|warn|error).*only" "$file"  # 仅日志函数
```

**硬编码值（应为动态）：**
```bash
# 硬编码 ID、计数或内容
grep -E "id.*=.*['\"].*['\"]" "$file"  # 硬编码字符串 ID
grep -E "count.*=.*\d+|length.*=.*\d+" "$file"  # 硬编码计数
grep -E "\\\$\d+\.\d{2}|\d+ items" "$file"  # 硬编码显示值
```

</stub_detection>

<react_components>

## React/Next.js 组件

**存在检查：**
```bash
# 文件存在且导出组件
[ -f "$component_path" ] && grep -E "export (default |)function|export const.*=.*\(" "$component_path"
```

**实质性检查：**
```bash
# 返回实际的 JSX，非占位符
grep -E "return.*<" "$component_path" | grep -v "return.*null" | grep -v "placeholder" -i

# 有有意义的内容（不只是包装 div）
grep -E "<[A-Z][a-zA-Z]+|className=|onClick=|onChange=" "$component_path"

# 使用 props 或 state（非静态）
grep -E "props\.|useState|useEffect|useContext|\{.*\}" "$component_path"
```

**React 特有的桩代码模式：**
```javascript
// 危险信号 — 这些是桩代码：
return <div>Component</div>
return <div>Placeholder</div>
return <div>{/* TODO */}</div>
return <p>Coming soon</p>
return null
return <></>

// 也是桩代码 — 空处理器：
onClick={() => {}}
onChange={() => console.log('clicked')}
onSubmit={(e) => e.preventDefault()}  // 仅阻止默认行为，不做任何事
```

**连接检查：**
```bash
# 组件导入了需要的依赖
grep -E "^import.*from" "$component_path"

# Props 实际被使用（不只是接收）
# 查找解构或 props.X 使用
grep -E "\{ .* \}.*props|\bprops\.[a-zA-Z]+" "$component_path"

# API 调用存在（对于数据获取组件）
grep -E "fetch\(|axios\.|useSWR|useQuery|getServerSideProps|getStaticProps" "$component_path"
```

**功能验证（需要人类）：**
- 组件是否渲染可见内容？
- 交互元素是否响应点击？
- 数据是否加载并显示？
- 错误状态是否适当展示？

</react_components>

<api_routes>

## API Routes（Next.js App Router / Express / 等）

**存在检查：**
```bash
# 路由文件存在
[ -f "$route_path" ]

# 导出 HTTP method handlers（Next.js App Router）
grep -E "export (async )?(function|const) (GET|POST|PUT|PATCH|DELETE)" "$route_path"

# 或 Express 风格 handlers
grep -E "\.(get|post|put|patch|delete)\(" "$route_path"
```

**实质性检查：**
```bash
# 有实际逻辑，不只是 return 语句
wc -l "$route_path"  # 超过 10-15 行表明是真正的实现

# 与数据源交互
grep -E "prisma\.|db\.|mongoose\.|sql|query|find|create|update|delete" "$route_path" -i

# 有错误处理
grep -E "try|catch|throw|error|Error" "$route_path"

# 返回有意义的响应
grep -E "Response\.json|res\.json|res\.send|return.*\{" "$route_path" | grep -v "message.*not implemented" -i
```

**API routes 特有的桩代码模式：**
```typescript
// 危险信号 — 这些是桩代码：
export async function POST() {
  return Response.json({ message: "Not implemented" })
}

export async function GET() {
  return Response.json([])  // 空数组，没有 DB 查询
}

export async function PUT() {
  return new Response()  // 空响应
}

// 仅 console log：
export async function POST(req) {
  console.log(await req.json())
  return Response.json({ ok: true })
}
```

**连接检查：**
```bash
# 导入数据库/服务客户端
grep -E "^import.*prisma|^import.*db|^import.*client" "$route_path"

# 实际使用了请求体（POST/PUT）
grep -E "req\.json\(\)|req\.body|request\.json\(\)" "$route_path"

# 验证输入（不只是信任请求）
grep -E "schema\.parse|validate|zod|yup|joi" "$route_path"
```

**功能验证（人类或自动化）：**
- GET 是否从数据库返回真实数据？
- POST 是否真的创建了记录？
- 错误响应是否有正确的状态码？
- 认证检查是否真的被强制执行？

</api_routes>

<database_schema>

## 数据库 Schema（Prisma / Drizzle / SQL）

**存在检查：**
```bash
# Schema 文件存在
[ -f "prisma/schema.prisma" ] || [ -f "drizzle/schema.ts" ] || [ -f "src/db/schema.sql" ]

# Model/table 已定义
grep -E "^model $model_name|CREATE TABLE $table_name|export const $table_name" "$schema_path"
```

**实质性检查：**
```bash
# 有预期字段（不只是 id）
grep -A 20 "model $model_name" "$schema_path" | grep -E "^\s+\w+\s+\w+"

# 有关系（如需要）
grep -E "@relation|REFERENCES|FOREIGN KEY" "$schema_path"

# 有适当的字段类型（不全是 String）
grep -A 20 "model $model_name" "$schema_path" | grep -E "Int|DateTime|Boolean|Float|Decimal|Json"
```

**Schema 特有的桩代码模式：**
```prisma
// 危险信号 — 这些是桩代码：
model User {
  id String @id
  // TODO: add fields
}

model Message {
  id        String @id
  content   String  // 只有一个真实字段
}

// 缺少关键字段：
model Order {
  id     String @id
  // 没有：userId, items, total, status, createdAt
}
```

**连接检查：**
```bash
# 迁移存在且已应用
ls prisma/migrations/ 2>/dev/null | wc -l  # 应 > 0
npx prisma migrate status 2>/dev/null | grep -v "pending"

# Client 已生成
[ -d "node_modules/.prisma/client" ]
```

**功能验证：**
```bash
# 可以查询该表（自动化）
npx prisma db execute --stdin <<< "SELECT COUNT(*) FROM $table_name"
```

</database_schema>

<hooks_utilities>

## 自定义 Hooks 和工具函数

**存在检查：**
```bash
# 文件存在且导出函数
[ -f "$hook_path" ] && grep -E "export (default )?(function|const)" "$hook_path"
```

**实质性检查：**
```bash
# Hook 使用了 React hooks（对于自定义 hooks）
grep -E "useState|useEffect|useCallback|useMemo|useRef|useContext" "$hook_path"

# 有有意义的返回值
grep -E "return \{|return \[" "$hook_path"

# 超过微不足道的长度
[ $(wc -l < "$hook_path") -gt 10 ]
```

**Hooks 特有的桩代码模式：**
```typescript
// 危险信号 — 这些是桩代码：
export function useAuth() {
  return { user: null, login: () => {}, logout: () => {} }
}

export function useCart() {
  const [items, setItems] = useState([])
  return { items, addItem: () => console.log('add'), removeItem: () => {} }
}

// 硬编码返回：
export function useUser() {
  return { name: "Test User", email: "test@example.com" }
}
```

**连接检查：**
```bash
# Hook 实际被某处导入
grep -r "import.*$hook_name" src/ --include="*.tsx" --include="*.ts" | grep -v "$hook_path"

# Hook 实际被调用
grep -r "$hook_name()" src/ --include="*.tsx" --include="*.ts" | grep -v "$hook_path"
```

</hooks_utilities>

<environment_config>

## 环境变量和配置

**存在检查：**
```bash
# .env 文件存在
[ -f ".env" ] || [ -f ".env.local" ]

# 所需变量已定义
grep -E "^$VAR_NAME=" .env .env.local 2>/dev/null
```

**实质性检查：**
```bash
# 变量有实际值（非占位符）
grep -E "^$VAR_NAME=.+" .env .env.local 2>/dev/null | grep -v "your-.*-here|xxx|placeholder|TODO" -i

# 值对类型看起来有效：
# - URL 应以 http 开头
# - 密钥应足够长
# - 布尔值应为 true/false
```

**环境变量特有的桩代码模式：**
```bash
// 危险信号 — 这些是桩代码：
DATABASE_URL=your-database-url-here
STRIPE_SECRET_KEY=sk_test_xxx
API_KEY=placeholder
NEXT_PUBLIC_API_URL=http://localhost:3000  # 生产环境仍指向 localhost
```

**连接检查：**
```bash
# 变量在代码中实际被使用
grep -r "process\.env\.$VAR_NAME|env\.$VAR_NAME" src/ --include="*.ts" --include="*.tsx"

# 变量在验证 schema 中（如果使用 zod/etc 验证 env）
grep -E "$VAR_NAME" src/env.ts src/env.mjs 2>/dev/null
```

</environment_config>

<wiring_verification>

## 连接验证模式

连接验证检查组件之间是否真的在通信。这是大多数桩代码隐藏的地方。

### 模式：组件 → API

**检查：** 组件是否真的调用了 API？

```bash
# 查找 fetch/axios 调用
grep -E "fetch\(['\"].*$api_path|axios\.(get|post).*$api_path" "$component_path"

# 验证没有被注释掉
grep -E "fetch\(|axios\." "$component_path" | grep -v "^.*//.*fetch"

# 检查响应被使用
grep -E "await.*fetch|\.then\(|setData|setState" "$component_path"
```

**危险信号：**
```typescript
// Fetch 存在但响应被忽略：
fetch('/api/messages')  // 没有 await，没有 .then，没有赋值

// Fetch 在注释中：
// fetch('/api/messages').then(r => r.json()).then(setMessages)

// Fetch 到错误的 endpoint：
fetch('/api/message')  // 拼写错误 — 应为 /api/messages
```

### 模式：API → 数据库

**检查：** API route 是否真的查询了数据库？

```bash
# 查找数据库调用
grep -E "prisma\.$model|db\.query|Model\.find" "$route_path"

# 验证使用了 await
grep -E "await.*prisma|await.*db\." "$route_path"

# 检查结果被返回
grep -E "return.*json.*data|res\.json.*result" "$route_path"
```

**危险信号：**
```typescript
// 查询存在但结果未返回：
await prisma.message.findMany()
return Response.json({ ok: true })  // 返回静态值，不是查询结果

// 查询未 await：
const messages = prisma.message.findMany()  // 缺少 await
return Response.json(messages)  // 返回 Promise，不是数据
```

### 模式：表单 → 处理器

**检查：** 表单提交是否真的做了什么？

```bash
# 查找 onSubmit 处理器
grep -E "onSubmit=\{|handleSubmit" "$component_path"

# 检查处理器有内容
grep -A 10 "onSubmit.*=" "$component_path" | grep -E "fetch|axios|mutate|dispatch"

# 验证不只是 preventDefault
grep -A 5 "onSubmit" "$component_path" | grep -v "only.*preventDefault" -i
```

**危险信号：**
```typescript
// 处理器仅阻止默认行为：
onSubmit={(e) => e.preventDefault()}

// 处理器仅日志：
const handleSubmit = (data) => {
  console.log(data)
}

// 处理器为空：
onSubmit={() => {}}
```

### 模式：状态 → 渲染

**检查：** 组件是否渲染状态而非硬编码内容？

```bash
# 在 JSX 中查找状态使用
grep -E "\{.*messages.*\}|\{.*data.*\}|\{.*items.*\}" "$component_path"

# 检查状态的 map/render
grep -E "\.map\(|\.filter\(|\.reduce\(" "$component_path"

# 验证动态内容
grep -E "\{[a-zA-Z_]+\." "$component_path"  # 变量插值
```

**危险信号：**
```tsx
// 硬编码而非状态：
return <div>
  <p>Message 1</p>
  <p>Message 2</p>
</div>

// 状态存在但未渲染：
const [messages, setMessages] = useState([])
return <div>No messages</div>  // 始终显示"无消息"

// 渲染了错误的状态：
const [messages, setMessages] = useState([])
return <div>{otherData.map(...)}</div>  // 使用了不同的数据
```

</wiring_verification>

<verification_checklist>

## 快速验证清单

对每种产物类型，过一遍此清单：

### 组件清单
- [ ] 文件在预期路径存在
- [ ] 导出函数/const 组件
- [ ] 返回 JSX（非 null/空）
- [ ] 渲染中无占位文本
- [ ] 使用 props 或 state（非静态）
- [ ] 事件处理器有真正的实现
- [ ] 导入正确解析
- [ ] 在应用某处被使用

### API Route 清单
- [ ] 文件在预期路径存在
- [ ] 导出 HTTP method handlers
- [ ] Handlers 超过 5 行
- [ ] 查询数据库或服务
- [ ] 返回有意义的响应（非空/占位符）
- [ ] 有错误处理
- [ ] 验证输入
- [ ] 被前端调用

### Schema 清单
- [ ] Model/table 已定义
- [ ] 有所有预期字段
- [ ] 字段有适当的类型
- [ ] 需要时定义了关系
- [ ] 迁移存在且已应用
- [ ] Client 已生成

### Hook/工具函数清单
- [ ] 文件在预期路径存在
- [ ] 导出函数
- [ ] 有有意义的实现（非空返回）
- [ ] 在应用某处被使用
- [ ] 返回值被消费

### 连接清单
- [ ] 组件 → API：fetch/axios 调用存在且使用了响应
- [ ] API → 数据库：查询存在且结果被返回
- [ ] 表单 → 处理器：onSubmit 调用 API/mutation
- [ ] 状态 → 渲染：状态变量出现在 JSX 中

</verification_checklist>

<automated_verification_script>

## 自动化验证方法

对于验证 subagent，使用此模式：

```bash
# 1. 检查存在
check_exists() {
  [ -f "$1" ] && echo "EXISTS: $1" || echo "MISSING: $1"
}

# 2. 检查桩代码模式
check_stubs() {
  local file="$1"
  local stubs=$(grep -c -E "TODO|FIXME|placeholder|not implemented" "$file" 2>/dev/null || echo 0)
  [ "$stubs" -gt 0 ] && echo "STUB_PATTERNS: $stubs in $file"
}

# 3. 检查连接（组件调用 API）
check_wiring() {
  local component="$1"
  local api_path="$2"
  grep -q "$api_path" "$component" && echo "WIRED: $component → $api_path" || echo "NOT_WIRED: $component → $api_path"
}

# 4. 检查实质性（超过 N 行，有预期模式）
check_substantive() {
  local file="$1"
  local min_lines="$2"
  local pattern="$3"
  local lines=$(wc -l < "$file" 2>/dev/null || echo 0)
  local has_pattern=$(grep -c -E "$pattern" "$file" 2>/dev/null || echo 0)
  [ "$lines" -ge "$min_lines" ] && [ "$has_pattern" -gt 0 ] && echo "SUBSTANTIVE: $file" || echo "THIN: $file ($lines lines, $has_pattern matches)"
}
```

对每个 must-have 产物运行这些检查。将结果汇总到 VERIFICATION.md。

</automated_verification_script>

<human_verification_triggers>

## 何时需要人类验证

有些事情无法通过程序验证。将这些标记为需要人类测试：

**始终需要人类：**
- 视觉外观（看起来对吗？）
- 用户流程完成（你真的能完成操作吗？）
- 实时行为（WebSocket、SSE）
- 外部服务集成（Stripe、邮件发送）
- 错误消息清晰度（消息有帮助吗？）
- 性能感受（感觉快吗？）

**不确定时需要人类：**
- grep 无法追踪的复杂连接
- 依赖状态的动态行为
- 边界情况和错误状态
- 移动端响应式
- 无障碍

**人类验证请求格式：**
```markdown
## 需要人类验证

### 1. 聊天消息发送
**测试：** 输入消息并点击发送
**预期：** 消息出现在列表中，输入框清空
**检查：** 刷新后消息是否保持？

### 2. 错误处理
**测试：** 断开网络，尝试发送
**预期：** 出现错误消息，消息未丢失
**检查：** 重新连接后可以重试吗？
```

</human_verification_triggers>

<checkpoint_automation_reference>

## Pre-Checkpoint 自动化

关于自动化优先的 checkpoint 模式、服务器生命周期管理、CLI 安装处理和错误恢复协议，请参见：

**@~/.claude/get-shit-done/references/checkpoints.md** → `<automation_reference>` 部分

关键原则：
- Claude 在展示 checkpoint 前设置验证环境
- 用户从不运行 CLI 命令（只访问 URL）
- 服务器生命周期：在 checkpoint 前启动，处理端口冲突，在整个过程中保持运行
- CLI 安装：安全时自动安装，否则创建 checkpoint 让用户选择
- 错误处理：在 checkpoint 前修复损坏的环境，绝不展示验证环境损坏的 checkpoint

</checkpoint_automation_reference>
