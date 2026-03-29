# Milestone 条目模板

完成 milestone 时将此条目添加到 `.planning/MILESTONES.md`：

```markdown
## v[X.Y] [名称] (发布：YYYY-MM-DD)

**交付：** [一句话描述发布了什么]

**完成的 Phases：** [X-Y]（共 [Z] 个 plans）

**关键成就：**
- [主要成就 1]
- [主要成就 2]
- [主要成就 3]
- [主要成就 4]

**统计：**
- 创建/修改了 [X] 个文件
- [Y] 行代码（主要语言）
- [Z] 个 phases，[N] 个 plans，[M] 个 tasks
- 从开始到发布 [D] 天（或 milestone 到 milestone）

**Git 范围：** `feat(XX-XX)` → `feat(YY-YY)`

**下一步：** [下一个 milestone 目标的简要描述，或 "项目完成"]

---
```

<structure>
如果 MILESTONES.md 不存在，用以下 header 创建：

```markdown
# 项目里程碑：[项目名称]

[按时间倒序排列 — 最新的在前]
```
</structure>

<guidelines>
**何时创建 milestones：**
- 初始 v1.0 MVP 发布
- 主要版本发布（v2.0、v3.0）
- 重要功能里程碑（v1.1、v1.2）
- 归档 planning 之前（捕获发布了什么）

**不要为以下情况创建 milestones：**
- 单个 phase 完成（正常 workflow）
- 进行中的工作（等到发布）
- 不构成发布的次要 bug 修复

**要包含的统计：**
- 修改文件计数：`git diff --stat feat(XX-XX)..feat(YY-YY) | tail -1`
- 代码行数：`find . -name "*.swift" -o -name "*.ts" | xargs wc -l`（或相关扩展名）
- 来自 ROADMAP 的 phase/plan/task 计数
- 从第一个 phase commit 到最后一个 phase commit 的时间线

**Git 范围格式：**
- milestone 的第一个 commit → 最后一个 commit
- 示例：phases 1-4 的 `feat(01-01)` → `feat(04-01)`
</guidelines>

<example>
```markdown
# 项目里程碑：WeatherBar

## v1.1 安全与优化 (发布：2025-12-10)

**交付：** 使用 Keychain 集成的安全加固和全面的错误处理

**完成的 Phases：** 5-6（共 3 个 plans）

**关键成就：**
- 将 API 密钥存储从明文迁移到 macOS Keychain
- 为网络故障实现全面的错误处理
- 添加 Sentry 崩溃报告集成
- 修复自动刷新计时器中的内存泄漏

**统计：**
- 修改了 23 个文件
- 新增 650 行 Swift 代码
- 2 个 phases，3 个 plans，12 个 tasks
- 从 v1.0 到 v1.1 用了 8 天

**Git 范围：** `feat(05-01)` → `feat(06-02)`

**下一步：** v2.0 SwiftUI 重新设计，支持 widget

---

## v1.0 MVP (发布：2025-11-25)

**交付：** 菜单栏天气应用，包含当前天气和 3 天预报

**完成的 Phases：** 1-4（共 7 个 plans）

**关键成就：**
- 菜单栏应用，带弹出式 UI（AppKit）
- OpenWeather API 集成，自动刷新
- 当前天气显示带天气图标
- 3 天预报列表带最高/最低温度
- 代码签名和公证以供分发

**统计：**
- 创建了 47 个文件
- 2,450 行 Swift 代码
- 4 个 phases，7 个 plans，28 个 tasks
- 从开始到发布用了 12 天

**Git 范围：** `feat(01-01)` → `feat(04-01)`

**下一步：** 为 v1.1 进行安全审计和加固
```
</example>
