# GSD 使用说明

- 当用户要求 GSD 或使用 `gsd-*` 命令时，使用 get-shit-done skill。
- 将 `/gsd-...` 或 `gsd-...` 视为命令调用，并从 `.github/skills/gsd-*` 加载匹配的文件。
- 当命令说要生成 subagent 时，优先使用 `.github/agents` 中匹配的自定义 agent。
- 除非用户明确要求，否则不要应用 GSD workflows。
- 完成任何 `gsd-*` 命令（或其触发的任何交付物：feature、bug fix、tests、docs 等）后，始终：(1) 通过 `ask_user` 提示用户提供下一步；重复此反馈循环直到用户明确表示完成。
