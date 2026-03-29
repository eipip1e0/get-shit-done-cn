# Context Window 监控器

一个 post-tool hook（Claude Code 用 `PostToolUse`，Gemini CLI 用 `AfterTool`），在 context window 使用率过高时警告 agent。

## 问题

Statusline 向 **用户** 显示 context 使用率，但 **agent** 没有对 context 限制的认知。当 context 耗尽时，agent 会继续工作直到撞墙 —— 可能正在任务中途且没有保存状态。

## 工作原理

1. Statusline hook 将 context 指标写入 `/tmp/claude-ctx-{session_id}.json`
2. 每次工具使用后，context monitor 读取这些指标
3. 当剩余 context 低于阈值时，注入警告作为 `additionalContext`
4. Agent 在对话中收到警告并可以相应行动

## 阈值

| 级别 | 剩余 | Agent 行为 |
|------|------|-----------|
| 正常 | > 35% | 无警告 |
| WARNING | <= 35% | 收尾当前任务，避免开始新的复杂工作 |
| CRITICAL | <= 25% | 立即停止，保存状态（`/gsd:pause-work`） |

## 防抖

为避免重复警告骚扰 agent：
- 第一次警告立即触发
- 后续警告之间需要 5 次工具使用
- 严重程度升级（WARNING → CRITICAL）绕过防抖

## 架构

```
Statusline Hook（gsd-statusline.js）
    | 写入
    v
/tmp/claude-ctx-{session_id}.json
    ^ 读取
    |
Context Monitor（gsd-context-monitor.js，PostToolUse/AfterTool）
    | 注入
    v
additionalContext → Agent 看到警告
```

桥接文件是一个简单的 JSON 对象：

```json
{
  "session_id": "abc123",
  "remaining_percentage": 28.5,
  "used_pct": 71,
  "timestamp": 1708200000
}
```

## 与 GSD 的集成

GSD 的 `/gsd:pause-work` 命令保存执行状态。WARNING 消息建议使用它。CRITICAL 消息指示立即保存状态。

## 设置

两个 hooks 在 `npx get-shit-done-cc` 安装期间自动注册：

- **Statusline**（写入桥接文件）：在 settings.json 中注册为 `statusLine`
- **Context Monitor**（读取桥接文件）：在 settings.json 中注册为 `PostToolUse` hook（Gemini 为 `AfterTool`）

在 `~/.claude/settings.json` 中手动注册（Claude Code）：

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ~/.claude/hooks/gsd-statusline.js"
  },
  "hooks": {
    "PostToolUse": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node ~/.claude/hooks/gsd-context-monitor.js"
          }
        ]
      }
    ]
  }
}
```

对于 Gemini CLI（`~/.gemini/settings.json`），使用 `AfterTool` 替代 `PostToolUse`：

```json
{
  "hooks": {
    "AfterTool": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node ~/.gemini/hooks/gsd-context-monitor.js"
          }
        ]
      }
    ]
  }
}
```

## 安全性

- Hook 将所有内容包裹在 try/catch 中，出错时静默退出
- 它从不阻止工具执行 —— 监控器故障不应中断 agent 的 workflow
- 过期指标（超过 60 秒）被忽略
- 缺失的桥接文件被优雅处理（subagent、新会话）
