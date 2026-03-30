---
phase: '01-test'
plan: '01'
type: execute
wave: 1
depends_on: []
files_modified:
  - output.txt
autonomous: true
requirements:
  - TEST-01
must_haves:
  truths:
    - output.txt 包含预期内容
  artifacts:
    - output.txt
  key_links: []
---

<objective>
创建一个简单的输出文件以证明 SDK 可以端到端执行计划。
</objective>

<tasks>
<task type="auto">
<name>创建输出文件</name>
<files>output.txt</files>
<action>创建 output.txt，内容为 'hello from gsd-sdk'</action>
<verify>test -f output.txt</verify>
<done>output.txt 包含预期内容</done>
</task>
</tasks>
