# 编码规范模板

用于 `.planning/codebase/CONVENTIONS.md` 的模板 — 捕获编码风格和模式。

**目的：** 记录此 codebase 中代码的编写方式。Claude 匹配现有风格的规范性指南。

---

## 文件模板

```markdown
# 编码规范

**分析日期：** [YYYY-MM-DD]

## 命名模式

**文件：**
- [模式：例如 "所有文件使用 kebab-case"]
- [测试文件：例如 "源文件旁的 *.test.ts"]
- [组件：例如 "React 组件用 PascalCase.tsx"]

**函数：**
- [模式：例如 "所有函数用 camelCase"]
- [异步：例如 "异步函数无特殊前缀"]
- [处理器：例如 "事件处理器用 handleEventName"]

**变量：**
- [模式：例如 "变量用 camelCase"]
- [常量：例如 "常量用 UPPER_SNAKE_CASE"]
- [私有：例如 "私有成员用 _前缀" 或 "无前缀"]

**类型：**
- [接口：例如 "PascalCase，无 I 前缀"]
- [类型：例如 "类型别名用 PascalCase"]
- [枚举：例如 "枚举名用 PascalCase，值用 UPPER_CASE"]

## 代码风格

**格式化：**
- [工具：例如 "Prettier，配置在 .prettierrc"]
- [行长度：例如 "最大 100 字符"]
- [引号：例如 "字符串使用单引号"]
- [分号：例如 "必需" 或 "省略"]

**Linting：**
- [工具：例如 "ESLint，配置在 eslint.config.js"]
- [规则：例如 "extends airbnb-base，生产环境无 console"]
- [运行：例如 "npm run lint"]

## 导入组织

**顺序：**
1. [例如 "外部包（react, express 等）"]
2. [例如 "内部模块（@/lib, @/components）"]
3. [例如 "相对导入（., ..）"]
4. [例如 "类型导入（import type {}）"]

**分组：**
- [空行：例如 "组之间空行"]
- [排序：例如 "每组内按字母排序"]

**路径别名：**
- [使用的别名：例如 "@/ 映射到 src/，@components/ 映射到 src/components/"]

## 错误处理

**模式：**
- [策略：例如 "抛出错误，在边界捕获"]
- [自定义错误：例如 "扩展 Error 类，命名为 *Error"]
- [异步：例如 "使用 try/catch，不用 .catch() 链"]

**错误类型：**
- [何时抛出：例如 "无效输入、缺少依赖"]
- [何时返回：例如 "预期失败返回 Result<T, E>"]
- [日志：例如 "抛出前带上下文记录错误"]

## 日志

**框架：**
- [工具：例如 "console.log、pino、winston"]
- [级别：例如 "debug、info、warn、error"]

**模式：**
- [格式：例如 "带上下文对象的结构化日志"]
- [何时：例如 "记录状态转换、外部调用"]
- [哪里：例如 "在 service 边界记录，不在 utils 中"]

## 注释

**何时注释：**
- [例如 "解释为什么，不是什么"]
- [例如 "记录业务逻辑、算法、边界情况"]
- [例如 "避免明显的注释如 // increment counter"]

**JSDoc/TSDoc：**
- [用法：例如 "公共 API 必需，内部可选"]
- [格式：例如 "使用 @param、@returns、@throws 标签"]

**TODO 注释：**
- [模式：例如 "// TODO(username): 描述"]
- [追踪：例如 "如有 issue 编号则链接"]

## 函数设计

**大小：**
- [例如 "保持在 50 行以内，提取 helpers"]

**参数：**
- [例如 "最多 3 个参数，更多时使用对象"]
- [例如 "在参数列表中解构对象"]

**返回值：**
- [例如 "显式返回，无隐式 undefined"]
- [例如 "guard clauses 提前返回"]

## 模块设计

**导出：**
- [例如 "优先命名导出，React 组件用默认导出"]
- [例如 "从 index.ts 导出公共 API"]

**桶文件（Barrel Files）：**
- [例如 "使用 index.ts 重新导出公共 API"]
- [例如 "避免循环依赖"]

---
*规范分析：[date]*
*模式变更时更新*
```

<guidelines>
**CONVENTIONS.md 中包含什么：**
- 在 codebase 中观察到的命名模式
- 格式化规则（Prettier 配置、linting 规则）
- 导入组织模式
- 错误处理策略
- 日志方法
- 注释约定
- 函数和模块设计模式

**不包含：**
- 架构决策（那是 ARCHITECTURE.md）
- 技术选择（那是 STACK.md）
- 测试模式（那是 TESTING.md）
- 文件组织（那是 STRUCTURE.md）

**填充此模板时：**
- 检查 .prettierrc、.eslintrc 或类似配置文件
- 检查 5-10 个代表性的源文件以识别模式
- 注意一致性：如果 80%+ 遵循某模式，记录它
- 规范性：使用 "使用 X" 而非 "有时使用 Y"
- 注意偏差：遗留代码使用 Y，新代码应使用 X
- 保持总共约 150 行以内

**在 phase planning 时有用：**
- 编写新代码（匹配现有风格）
- 添加功能（遵循命名模式）
- 重构（应用一致的规范）
- 代码审查（对照文档化模式）
- 引导（理解风格期望）

**分析方法：**
- 扫描 src/ 目录的文件命名模式
- 检查 package.json 的 lint/format 脚本
- 读取 5-10 个文件以识别函数命名、错误处理
- 查找配置文件（.prettierrc、eslint.config.js）
- 注意导入、注释、函数签名中的模式
</guidelines>
