---
phase: {N}
slug: {phase-slug}
status: draft
nyquist_compliant: false
wave_0_complete: false
created: {date}
---

# Phase {N} — 验证策略

> 每个 phase 的验证契约，用于执行期间的反馈采样。

---

## 测试基础设施

| 属性 | 值 |
|------|-----|
| **框架** | {pytest 7.x / jest 29.x / vitest / go test / other} |
| **配置文件** | {路径或 "none — Wave 0 安装"} |
| **快速运行命令** | `{quick command}` |
| **完整套件命令** | `{full command}` |
| **预计运行时间** | ~{N} 秒 |

---

## 采样率

- **每次 task commit 后：** 运行 `{quick run command}`
- **每次 plan wave 后：** 运行 `{full suite command}`
- **在 `/gsd:verify-work` 之前：** 完整套件必须全部通过
- **最大反馈延迟：** {N} 秒

---

## 每任务验证映射

| Task ID | Plan | Wave | Requirement | 测试类型 | 自动化命令 | 文件存在 | 状态 |
|---------|------|------|-------------|---------|-----------|---------|------|
| {N}-01-01 | 01 | 1 | REQ-{XX} | unit | `{command}` | ✅ / ❌ W0 | ⬜ pending |

*状态：⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 要求

- [ ] `{tests/test_file.py}` — REQ-{XX} 的桩文件
- [ ] `{tests/conftest.py}` — 共享 fixtures
- [ ] `{framework install}` — 如果未检测到框架

*如果没有：「现有基础设施覆盖所有 phase 需求。」*

---

## 仅手动验证

| 行为 | Requirement | 为何手动 | 测试说明 |
|------|-------------|---------|---------|
| {behavior} | REQ-{XX} | {reason} | {steps} |

*如果没有：「所有 phase 行为都有自动化验证。」*

---

## 验证签署

- [ ] 所有 tasks 都有 `<automated>` verify 或 Wave 0 依赖
- [ ] 采样连续性：没有连续 3 个 tasks 没有自动化验证
- [ ] Wave 0 覆盖所有 MISSING 引用
- [ ] 无 watch-mode 标志
- [ ] 反馈延迟 < {N}s
- [ ] frontmatter 中设置了 `nyquist_compliant: true`

**审批：** {pending / approved YYYY-MM-DD}
