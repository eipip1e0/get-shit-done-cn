#!/usr/bin/env node
/**
 * Copy GSD hooks to dist for installation.
 * Validates JavaScript syntax before copying to prevent shipping broken hooks.
 * See #1107, #1109, #1125, #1161 — a duplicate const declaration shipped
 * in dist and caused PostToolUse hook errors for all users.
 *
 * 将 GSD hooks 复制到 dist 目录以供安装。
 * 在复制前验证 JavaScript 语法，防止发布损坏的 hooks。
 * 参见 #1107、#1109、#1125、#1161 — 曾有一个重复的 const 声明被发布到 dist，
 * 导致所有用户的 PostToolUse hook 出错。
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

// hooks 源文件目录
const HOOKS_DIR = path.join(__dirname, '..', 'hooks');
// 构建输出目录
const DIST_DIR = path.join(HOOKS_DIR, 'dist');

// Hooks to copy (pure Node.js, no bundling needed)
// 需要复制的 hooks（纯 Node.js，无需打包）
const HOOKS_TO_COPY = [
  'gsd-check-update.js',
  'gsd-context-monitor.js',
  'gsd-prompt-guard.js',
  'gsd-statusline.js',
  'gsd-workflow-guard.js'
];

/**
 * Validate JavaScript syntax without executing the file.
 * Catches SyntaxError (duplicate const, missing brackets, etc.)
 * before the hook gets shipped to users.
 *
 * 在不执行文件的前提下验证 JavaScript 语法。
 * 在 hook 发布给用户之前捕获 SyntaxError（重复 const、缺少括号等）。
 *
 * @param {string} filePath - 待验证的文件路径
 * @returns {string|null} 错误信息，无错误返回 null
 */
function validateSyntax(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  try {
    // Use vm.compileFunction to check syntax without executing
    // 使用 vm.Script 检查语法而不执行
    new vm.Script(content, { filename: path.basename(filePath) });
    return null; // No error / 无错误
  } catch (e) {
    if (e instanceof SyntaxError) {
      return e.message;
    }
    throw e;
  }
}

/**
 * 构建入口函数：验证并复制 hooks 到 dist 目录
 */
function build() {
  // Ensure dist directory exists
  // 确保 dist 目录存在
  if (!fs.existsSync(DIST_DIR)) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
  }

  let hasErrors = false;

  // Copy hooks to dist with syntax validation
  // 将 hooks 复制到 dist，同时进行语法验证
  for (const hook of HOOKS_TO_COPY) {
    const src = path.join(HOOKS_DIR, hook);
    const dest = path.join(DIST_DIR, hook);

    if (!fs.existsSync(src)) {
      console.warn(`Warning: ${hook} not found, skipping`);
      continue;
    }

    // Validate syntax before copying
    // 复制前验证语法
    const syntaxError = validateSyntax(src);
    if (syntaxError) {
      console.error(`\x1b[31m✗ ${hook}: SyntaxError — ${syntaxError}\x1b[0m`);
      hasErrors = true;
      continue;
    }

    console.log(`\x1b[32m✓\x1b[0m Copying ${hook}...`);
    fs.copyFileSync(src, dest);
  }

  // 存在语法错误时中止构建
  if (hasErrors) {
    console.error('\n\x1b[31mBuild failed: fix syntax errors above before publishing.\x1b[0m');
    process.exit(1);
  }

  console.log('\nBuild complete.');
}

build();
