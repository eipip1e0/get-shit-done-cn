---
description: GSD 更新后重新应用本地修改
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, AskUserQuestion
---

<purpose>
GSD 更新擦除并重新安装文件后，此命令将用户先前保存的本地修改合并回新版本。使用智能比较处理上游文件也已变更的情况。
</purpose>

<process>

## 步骤 1：检测已备份的补丁

检查本地补丁目录：

```bash
# 全局安装——检测运行时配置目录
if [ -d "$HOME/.config/opencode/gsd-local-patches" ]; then
  PATCHES_DIR="$HOME/.config/opencode/gsd-local-patches"
elif [ -d "$HOME/.opencode/gsd-local-patches" ]; then
  PATCHES_DIR="$HOME/.opencode/gsd-local-patches"
elif [ -d "$HOME/.gemini/gsd-local-patches" ]; then
  PATCHES_DIR="$HOME/.gemini/gsd-local-patches"
else
  PATCHES_DIR="$HOME/.claude/gsd-local-patches"
fi
# 本地安装回退——检查所有运行时目录
if [ ! -d "$PATCHES_DIR" ]; then
  for dir in .config/opencode .opencode .gemini .claude; do
    if [ -d "./$dir/gsd-local-patches" ]; then
      PATCHES_DIR="./$dir/gsd-local-patches"
      break
    fi
  done
fi
```

从补丁目录读取 `backup-meta.json`。

**如果未找到补丁：**
```
未找到本地补丁。无需重新应用。

当你在修改任何 GSD workflow、命令或 agent 文件后运行 /gsd:update 时，
本地补丁会自动保存。
```
退出。

## 步骤 2：显示补丁摘要

```
## 待重新应用的本地补丁

**备份来源：** v{from_version}
**当前版本：** {读取 VERSION 文件}
**已修改文件：** {数量}

| # | 文件 | 状态 |
|---|------|------|
| 1 | {file_path} | 待处理 |
| 2 | {file_path} | 待处理 |
```

## 步骤 3：合并每个文件

对 `backup-meta.json` 中的每个文件：

1. **读取备份版本**（来自 `gsd-local-patches/` 的用户修改副本）
2. **读取新安装版本**（更新后的当前文件）
3. **比较和合并：**

   - 如果新文件与备份文件相同：跳过（修改已被上游纳入）
   - 如果新文件不同：识别用户的修改并将其应用到新版本

   **合并策略：**
   - 完整读取两个版本
   - 识别用户添加或修改的部分（查找添加项，而不仅是路径替换的差异）
   - 将用户的添加/修改应用到新版本
   - 如果用户修改的部分在上游也发生了变更：标记为冲突，展示两个版本，询问用户保留哪个

4. **写入合并结果**到已安装的位置
5. **报告状态：**
   - `已合并` — 用户修改已干净应用
   - `已跳过` — 修改已在上游
   - `冲突` — 用户已选择解决方案

## 步骤 4：更新清单

重新应用后，重新生成文件清单，以便后续更新正确检测这些为用户修改：

```bash
# 清单将在下次 /gsd:update 时重新生成
# 目前只需记录哪些文件被修改了
```

## 步骤 5：清理选项

询问用户：
- "保留补丁备份供参考？" → 保留 `gsd-local-patches/`
- "清理补丁备份？" → 删除 `gsd-local-patches/` 目录

## 步骤 6：报告

```
## 补丁已重新应用

| # | 文件 | 状态 |
|---|------|------|
| 1 | {file_path} | ✓ 已合并 |
| 2 | {file_path} | ○ 已跳过（已在上游） |
| 3 | {file_path} | ⚠ 冲突已解决 |

{数量} 个文件已更新。你的本地修改已再次激活。
```

</process>

<success_criteria>
- [ ] 所有已备份的补丁已处理
- [ ] 用户修改已合并到新版本
- [ ] 冲突已与用户交互解决
- [ ] 每个文件的状态已报告
</success_criteria>
