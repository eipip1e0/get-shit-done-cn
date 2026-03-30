---
name: gsd:thread
description: 管理跨会话工作的持久上下文 thread
argument-hint: [名称 | 描述]
allowed-tools:
  - Read
  - Write
  - Bash
---

<objective>
创建、列出或恢复持久上下文 thread。Thread 是轻量级的
跨会话知识存储，用于跨多个会话但
不属于任何特定 phase 的工作。
</objective>

<process>

**解析 $ARGUMENTS 以确定模式：**

<mode_list>
**如果无参数或 $ARGUMENTS 为空：**

列出所有 thread：
```bash
ls .planning/threads/*.md 2>/dev/null
```

对于每个 thread，读取前几行以展示标题和状态：
```
## 活跃 Thread

| Thread | 状态 | 最后更新 |
|--------|------|---------|
| fix-deploy-key-auth | OPEN | 2026-03-15 |
| pasta-tcp-timeout | RESOLVED | 2026-03-12 |
| perf-investigation | IN PROGRESS | 2026-03-17 |
```

如果不存在 thread，显示：
```
未找到 thread。使用以下命令创建：/gsd:thread <描述>
```
</mode_list>

<mode_resume>
**如果 $ARGUMENTS 匹配已有的 thread 名称（文件存在）：**

恢复 thread——将其上下文加载到当前会话：
```bash
cat ".planning/threads/${THREAD_NAME}.md"
```

展示 thread 内容并询问用户下一步要处理什么。
如果 thread 状态为 `OPEN`，则更新为 `IN PROGRESS`。
</mode_resume>

<mode_create>
**如果 $ARGUMENTS 是新描述（无匹配的 thread 文件）：**

创建新 thread：

1. 从描述生成 slug：
   ```bash
   SLUG=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" generate-slug "$ARGUMENTS")
   ```

2. 如果需要，创建 threads 目录：
   ```bash
   mkdir -p .planning/threads
   ```

3. 写入 thread 文件：
   ```bash
   cat > ".planning/threads/${SLUG}.md" << 'EOF'
   # Thread: {描述}

   ## 状态: OPEN

   ## 目标

   {描述}

   ## 上下文

   *创建于 {今天的日期} 的会话。*

   ## 参考

   - *（添加链接、文件路径或 issue 编号）*

   ## 后续步骤

   - *（下一个会话应首先做什么）*
   EOF
   ```

4. 如果当前会话中有相关上下文（代码片段、错误消息、调查结果），提取并添加到上下文部分。

5. 提交：
   ```bash
   node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" commit "docs: create thread — ${ARGUMENTS}" --files ".planning/threads/${SLUG}.md"
   ```

6. 报告：
   ```
   ## 🧵 Thread 已创建

   Thread: {slug}
   文件: .planning/threads/{slug}.md

   随时恢复：/gsd:thread {slug}
   ```
</mode_create>

</process>

<notes>
- Thread 不是 phase 作用域的——它们独立于 roadmap 存在
- 比 /gsd:pause-work 更轻量——没有 phase 状态，没有计划上下文
- 价值在于上下文和后续步骤——冷启动会话可以立即接手
- Thread 在成熟时可以提升为 phase 或 backlog 条目：
  /gsd:add-phase 或 /gsd:add-backlog 并附带 thread 的上下文
- Thread 文件位于 .planning/threads/——不会与 phase 或其他 GSD 结构冲突
</notes>
