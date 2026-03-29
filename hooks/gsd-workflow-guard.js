#!/usr/bin/env node
// gsd-hook-version: {{GSD_VERSION}}
// GSD Workflow Guard — PreToolUse hook
// Detects when Claude attempts file edits outside a GSD workflow context
// (no active /gsd: command or Task subagent) and injects an advisory warning.
//
// This is a SOFT guard — it advises, not blocks. The edit still proceeds.
// The warning nudges Claude to use /gsd:quick or /gsd:fast instead of
// making direct edits that bypass state tracking.
//
// Enable via config: hooks.workflow_guard: true (default: false)
// Only triggers on Write/Edit tool calls to non-.planning/ files.
//
// GSD 工作流守卫 — PreToolUse hook
// 检测 Claude 是否在 GSD 工作流上下文之外尝试文件编辑
// （没有活跃的 /gsd: 命令或 Task 子代理），并注入建议性警告。
//
// 这是一个软守卫 — 仅建议，不阻断。编辑操作仍会继续。
// 警告会提示 Claude 使用 /gsd:quick 或 /gsd:fast 而非
// 绕过状态跟踪的直接编辑。
//
// 通过配置启用：hooks.workflow_guard: true（默认：false）
// 仅在 Write/Edit 工具调用操作非 .planning/ 文件时触发。

const fs = require('fs');
const path = require('path');

let input = '';
// 超时守卫：3 秒内 stdin 未关闭则静默退出
const stdinTimeout = setTimeout(() => process.exit(0), 3000);
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  clearTimeout(stdinTimeout);
  try {
    const data = JSON.parse(input);
    const toolName = data.tool_name;

    // Only guard Write and Edit tool calls
    // 仅守卫 Write 和 Edit 工具调用
    if (toolName !== 'Write' && toolName !== 'Edit') {
      process.exit(0);
    }

    // Check if we're inside a GSD workflow (Task subagent or /gsd: command)
    // Subagents have a session_id that differs from the parent
    // and typically have a description field set by the orchestrator
    // 检查是否处于 GSD 工作流内部（Task 子代理或 /gsd: 命令）
    // 子代理的 session_id 与父级不同，通常有编排器设置的 description 字段
    if (data.tool_input?.is_subagent || data.session_type === 'task') {
      process.exit(0);
    }

    // Check the file being edited
    // 获取被编辑的文件路径
    const filePath = data.tool_input?.file_path || data.tool_input?.path || '';

    // Allow edits to .planning/ files (GSD state management)
    // 允许编辑 .planning/ 文件（GSD 状态管理）
    if (filePath.includes('.planning/') || filePath.includes('.planning\\')) {
      process.exit(0);
    }

    // Allow edits to common config/docs files that don't need GSD tracking
    // 允许编辑不需要 GSD 跟踪的常见配置/文档文件
    const allowedPatterns = [
      /\.gitignore$/,
      /\.env/,
      /CLAUDE\.md$/,
      /AGENTS\.md$/,
      /GEMINI\.md$/,
      /settings\.json$/,
    ];
    if (allowedPatterns.some(p => p.test(filePath))) {
      process.exit(0);
    }

    // Check if workflow guard is enabled
    // 检查工作流守卫是否已启用
    const cwd = data.cwd || process.cwd();
    const configPath = path.join(cwd, '.planning', 'config.json');
    if (fs.existsSync(configPath)) {
      try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        if (!config.hooks?.workflow_guard) {
          process.exit(0); // Guard disabled (default) / 守卫已禁用（默认）
        }
      } catch (e) {
        process.exit(0); // 配置解析失败，静默退出
      }
    } else {
      process.exit(0); // No GSD project — don't guard / 没有 GSD 项目 — 不进行守卫
    }

    // If we get here: GSD project, guard enabled, file edit outside .planning/,
    // not in a subagent context. Inject advisory warning.
    // 到达此处说明：GSD 项目存在、守卫已启用、编辑的是 .planning/ 之外的文件、
    // 不在子代理上下文中。注入建议性警告。
    const output = {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        additionalContext: `⚠️ WORKFLOW ADVISORY: You're editing ${path.basename(filePath)} directly without a GSD command. ` +
          'This edit will not be tracked in STATE.md or produce a SUMMARY.md. ' +
          'Consider using /gsd:fast for trivial fixes or /gsd:quick for larger changes ' +
          'to maintain project state tracking. ' +
          'If this is intentional (e.g., user explicitly asked for a direct edit), proceed normally.'
      }
    };

    process.stdout.write(JSON.stringify(output));
  } catch (e) {
    // Silent fail — never block tool execution
    process.exit(0);
  }
});
