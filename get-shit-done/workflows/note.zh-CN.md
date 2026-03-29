<purpose>
Zero-friction idea capture. One Write call, one confirmation line. No questions, no prompts.
Runs inline — no Task, no AskUserQuestion, no Bash.
</purpose>

<required_reading>
Read all files referenced by the invoking prompt's execution_context before starting.
</required_reading>

<process>

<step name="storage_format">
**笔记存储格式。**

笔记存储为单独的 markdown 文件：

- **项目范围**： `.planning/notes/{YYYY-MM-DD}-{slug}.md` — 当当前目录存在 `.planning/` 时使用
- **全局范围**： `~/.claude/notes/{YYYY-MM-DD}-{slug}.md` — 当无 `.planning/` 或存在 `--global` 标志时回退

每个笔记文件：

```markdown
---
date: "YYYY-MM-DD HH:mm"
promoted: false
---

{note text verbatim}
```

**`--global` 标志**： 解析前从 `$ARGUMENTS` 中任意位置去除 `--global`。 存在时，强制全局范围，无论 `.planning/` 是否存在。

**重要**：如果 `.planning/` 不存在不要创建。静默回退到全局范围。
</step>

<step name="parse_subcommand">
**Parse subcommand from $ARGUMENTS (after stripping --global).**

| Condition | Subcommand |
|-----------|------------|
| Arguments are exactly `list` (case-insensitive) | **list** |
| Arguments are exactly `promote <N>` where N is a number | **promote** |
| Arguments are empty (no text at all) | **list** |
| Anything else | **append** (the text IS the note) |

**Critical**: `list` is only a subcommand when it's the ENTIRE argument. `/gsd:note list of groceries` saves a note with text "list of groceries". Same for `promote` — only a subcommand when followed by exactly one number.
</step>

<step name="append">
**子命令：append — 创建带时间戳的笔记文件。**

1. 根据上方存储格式确定范围（项目或全局）
2. 确保笔记目录存在 (`.planning/notes/` or `~/.claude/notes/`)
3. 生成 slug：笔记文本的前约 4 个有意义单词，小写，连字符分隔 (strip articles/prepositions from the start)
4. 生成文件名： `{YYYY-MM-DD}-{slug}.md`
   - 如果同名文件已存在，追加 `-2`、`-3` 等
5. 写入带 frontmatter 和笔记文本的文件 (see storage format)
6. 用一行确认： `Noted ({scope}): {note text}`
   - Where `{scope}` is "project" or "global"

**约束：**
- **永远不要修改笔记文本** — 逐字捕获，包括拼写错误
- **永远不要提问** — 只是写入和确认
- **Timestamp format**: Use local time, `YYYY-MM-DD HH:mm` (24-hour, no seconds)
</step>

<step name="list">
**子命令：list — 显示两个范围的笔记。**

1. Glob `.planning/notes/*.md` (if directory exists) — project notes
2. Glob `~/.claude/notes/*.md` (if directory exists) — global notes
3. For each file, read frontmatter to get `date` and `promoted` status
4. Exclude files where `promoted: true` from active counts (but still show them, dimmed)
5. Sort by date, number all active entries sequentially starting at 1
6. If total active entries > 20, show only the last 10 with a note about how many were omitted

**显示格式：**

```
Notes:

Project (.planning/notes/):
  1. [2026-02-08 14:32] refactor the hook system to support async validators
  2. [promoted] [2026-02-08 14:40] add rate limiting to the API endpoints
  3. [2026-02-08 15:10] consider adding a --dry-run flag to build

Global (~/.claude/notes/):
  4. [2026-02-08 10:00] cross-project idea about shared config

{count} active note(s). Use `/gsd:note promote <N>` to convert to a todo.
```

If a scope has no directory or no entries, show: `(no notes)`
</step>

<step name="promote">
**子命令：promote — 将笔记转换为 todo。**

1. Run the **list** logic to build the numbered index (both scopes)
2. Find entry N from the numbered list
3. If N is invalid or refers to an already-promoted note, tell the user and stop
4. **Requires `.planning/` directory** — if it doesn't exist, warn: "Todos require a GSD project. Run `/gsd:new-project` to initialize one."
5. Ensure `.planning/todos/pending/` directory exists
6. Generate todo ID: `{NNN}-{slug}` where NNN is the next sequential number (scan both `.planning/todos/pending/` and `.planning/todos/done/` for the highest existing number, increment by 1, zero-pad to 3 digits) and slug is the first ~4 meaningful words of the note text
7. Extract the note text from the source file (body after frontmatter)
8. Create `.planning/todos/pending/{id}.md`:

```yaml
---
title: "{note text}"
status: pending
priority: P2
source: "promoted from /gsd:note"
created: {YYYY-MM-DD}
theme: general
---

## Goal

{note text}

## Context

Promoted from quick note captured on {original date}.

## Acceptance Criteria

- [ ] {primary criterion derived from note text}
```

9. Mark the source note file as promoted: update its frontmatter to `promoted: true`
10. 确认： `Promoted note {N} to todo {id}: {note text}`
</step>

</process>

<edge_cases>
1. **"list" as note text**: `/gsd:note list of things` saves note "list of things" (subcommand only when `list` is the entire arg)
2. **No `.planning/`**: Falls back to global `~/.claude/notes/` — works in any directory
3. **Promote without project**: Warns that todos require `.planning/`, suggests `/gsd:new-project`
4. **Large files**: `list` shows last 10 when >20 active entries
5. **Duplicate slugs**: Append `-2`, `-3` etc. to filename if slug already used on same date
6. **`--global` position**: Stripped from anywhere — `--global my idea` and `my idea --global` both save "my idea" globally
7. **Promote already-promoted**: Tell user "Note {N} is already promoted" and stop
8. **Empty note text after stripping flags**: Treat as `list` subcommand
</edge_cases>

<success_criteria>
- [ ] Append: Note file written with correct frontmatter and verbatim text
- [ ] Append: No questions asked — instant capture
- [ ] List: Both scopes shown with sequential numbering
- [ ] List: Promoted notes shown but dimmed
- [ ] Promote: Todo created with correct format
- [ ] Promote: Source note marked as promoted
- [ ] Global fallback: Works when no `.planning/` exists
</success_criteria>
