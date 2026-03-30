# CLAUDE.md 模板

用于项目根目录 `CLAUDE.md` 的模板 — 由 `gsd-tools generate-claude-md` 自动生成。

包含 6 个以 marker 分隔的部分。每个部分可独立更新。
`generate-claude-md` 子命令管理 5 个部分（project、stack、conventions、architecture、workflow enforcement）。
profile 部分由 `generate-claude-profile` 专门管理。

---

## 部分模板

### Project 部分
```
<!-- GSD:project-start source:PROJECT.md -->
## 项目

{{project_content}}
<!-- GSD:project-end -->
```

**回退文本：**
```
项目尚未初始化。运行 /gsd:new-project 进行设置。
```

### Stack 部分
```
<!-- GSD:stack-start source:STACK.md -->
## 技术栈

{{stack_content}}
<!-- GSD:stack-end -->
```

**回退文本：**
```
技术栈尚未记录。将在 codebase mapping 或第一个 phase 后填充。
```

### Conventions 部分
```
<!-- GSD:conventions-start source:CONVENTIONS.md -->
## 编码规范

{{conventions_content}}
<!-- GSD:conventions-end -->
```

**回退文本：**
```
编码规范尚未建立。将在开发过程中随模式出现而填充。
```

### Architecture 部分
```
<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## 架构

{{architecture_content}}
<!-- GSD:architecture-end -->
```

**回退文本：**
```
架构尚未映射。遵循 codebase 中发现的现有模式。
```

### Workflow Enforcement 部分
```
<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow 强制

在使用 Edit、Write 或其他文件变更工具之前，请通过 GSD 命令开始工作，以保持 planning artifacts 和执行上下文同步。

使用以下入口：
- `/gsd:quick` 用于小型修复、文档更新和临时任务
- `/gsd:debug` 用于调查和 bug 修复
- `/gsd:execute-phase` 用于有计划的 phase 工作

除非用户明确要求绕过，否则不要在 GSD workflow 之外进行直接的 repo 编辑。
<!-- GSD:workflow-end -->
```

### Profile 部分（仅占位符）
```
<!-- GSD:profile-start -->
## 开发者画像

> 画像尚未配置。运行 `/gsd:profile-user` 生成你的开发者画像。
> 此部分由 `generate-claude-profile` 管理 — 不要手动编辑。
<!-- GSD:profile-end -->
```

**注意：** 此部分不由 `generate-claude-md` 管理。它由 `generate-claude-profile` 专门管理。
上面的占位符仅在创建新的 CLAUDE.md 文件且尚无 profile 部分时使用。

---

## 部分顺序

1. **Project** — 身份和目的（这个项目是什么）
2. **Stack** — 技术选择（使用什么工具）
3. **Conventions** — 代码模式和规则（如何编写代码）
4. **Architecture** — 系统结构（组件如何组合）
5. **Workflow Enforcement** — 文件变更工作的默认 GSD 入口
6. **Profile** — 开发者行为偏好（如何交互）

## Marker 格式

- 开始：`<!-- GSD:{name}-start source:{file} -->`
- 结束：`<!-- GSD:{name}-end -->`
- source 属性支持在源文件变更时进行定向更新
- 对开始 marker 的部分匹配（不含关闭 `-->`）用于检测

## 回退行为

当源文件缺失时，回退文本提供 Claude 可操作的指导：
- 在缺少数据时引导 Claude 的行为
- 不是占位广告或 "missing" 通知
- 每个回退告诉 Claude 该做什么，而不仅仅是缺少什么
