#!/usr/bin/env node
// Cross-platform test runner — resolves test file globs via Node
// instead of relying on shell expansion (which fails on Windows PowerShell/cmd).
// Propagates NODE_V8_COVERAGE so c8 collects coverage from the child process.
//
// 跨平台测试运行器 — 通过 Node 解析测试文件 glob 模式，
// 而非依赖 shell 展开（在 Windows PowerShell/cmd 中会失败）。
// 传播 NODE_V8_COVERAGE 环境变量，以便 c8 从子进程收集覆盖率数据。
'use strict';

const { readdirSync } = require('fs');
const { join } = require('path');
const { execFileSync } = require('child_process');

// 测试文件目录
const testDir = join(__dirname, '..', 'tests');
// 读取并过滤所有 .test.cjs 测试文件，按名称排序
const files = readdirSync(testDir)
  .filter(f => f.endsWith('.test.cjs'))
  .sort()
  .map(f => join('tests', f));

if (files.length === 0) {
  console.error('No test files found in tests/');
  process.exit(1);
}

try {
  // 使用 Node.js 内置测试运行器执行所有测试文件
  execFileSync(process.execPath, ['--test', ...files], {
    stdio: 'inherit',
    env: { ...process.env },
  });
} catch (err) {
  // 测试失败时，使用错误状态码退出
  process.exit(err.status || 1);
}
