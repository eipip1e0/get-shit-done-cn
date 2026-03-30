# Phase 参数解析

解析和规范化用于操作 phases 的 command 参数。

## 提取

从 `$ARGUMENTS` 中：
- 提取 phase 编号（第一个数字参数）
- 提取 flags（以 `--` 为前缀）
- 其余文本为描述（用于 insert/add commands）

## 使用 gsd-tools

`find-phase` command 在一步中处理规范化和验证：

```bash
PHASE_INFO=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" find-phase "${PHASE}")
```

返回 JSON，包含：
- `found`：true/false
- `directory`：phase 目录的完整路径
- `phase_number`：规范化编号（例如 "06"、"06.1"）
- `phase_name`：名称部分（例如 "foundation"）
- `plans`：PLAN.md 文件数组
- `summaries`：SUMMARY.md 文件数组

## 手动规范化（旧版）

将整数 phase 零填充为 2 位。保留 decimal 后缀。

```bash
# 规范化 phase 编号
if [[ "$PHASE" =~ ^[0-9]+$ ]]; then
  # 整数：8 → 08
  PHASE=$(printf "%02d" "$PHASE")
elif [[ "$PHASE" =~ ^([0-9]+)\.([0-9]+)$ ]]; then
  # Decimal：2.1 → 02.1
  PHASE=$(printf "%02d.%s" "${BASH_REMATCH[1]}" "${BASH_REMATCH[2]}")
fi
```

## 验证

使用 `roadmap get-phase` 验证 phase 是否存在：

```bash
PHASE_CHECK=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" roadmap get-phase "${PHASE}" --pick found)
if [ "$PHASE_CHECK" = "false" ]; then
  echo "ERROR: Phase ${PHASE} not found in roadmap"
  exit 1
fi
```

## 目录查找

使用 `find-phase` 进行目录查找：

```bash
PHASE_DIR=$(node "$HOME/.claude/get-shit-done/bin/gsd-tools.cjs" find-phase "${PHASE}" --raw)
```
