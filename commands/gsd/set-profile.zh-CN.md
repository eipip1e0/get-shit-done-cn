---
name: gsd:set-profile
description: 切换 GSD agent 的模型配置文件（quality/balanced/budget/inherit）
argument-hint: <配置文件 (quality|balanced|budget|inherit)>
model: haiku
allowed-tools:
  - Bash
---

直接向用户展示以下输出，不添加额外评论：

!`node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" config-set-model-profile $ARGUMENTS --raw`
