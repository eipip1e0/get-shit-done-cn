---
phase: XX-name
plan: YY
subsystem: [主要类别]
tags: [可搜索的技术]
requires:
  - phase: [先前 phase]
    provides: [该 phase 构建的内容]
provides:
  - [构建/交付内容的列表]
affects: [phase 名称或关键词列表]
tech-stack:
  added: [库/工具]
  patterns: [架构/代码模式]
key-files:
  created: [创建的重要文件]
  modified: [修改的重要文件]
key-decisions:
  - "决策 1"
patterns-established:
  - "模式 1：描述"
duration: Xmin
completed: YYYY-MM-DD
---

# Phase [X]: [名称] Summary（复杂版）

**[描述结果的实质性一行]**

## 性能
- **时长：** [time]
- **Tasks：** [完成数量]
- **修改文件：** [count]

## 成就
- [关键成果 1]
- [关键成果 2]

## Task Commits
1. **Task 1: [task 名称]** - `hash`
2. **Task 2: [task 名称]** - `hash`
3. **Task 3: [task 名称]** - `hash`

## 创建/修改的文件
- `path/to/file.ts` - 它做什么
- `path/to/another.ts` - 它做什么

## 做出的决策
[关键决策及简要理由]

## 偏离 Plan（自动修复）
[按 GSD 偏离规则的详细自动修复记录]

## 遇到的问题
[计划工作中的问题和解决方案]

## 下一 Phase 就绪
[为下一 phase 准备了什么]
[阻塞或关注]
