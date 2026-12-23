# AgentForge（智铸台）插件（Claude Code）

在你的 AI 编程工具里，用聊天的方式把一个 AI Agent 点子变成：

- **`PRD.md`**：AI 能看懂的需求文档
- **`方案.md`**：技术方案（选哪些机制、分几层、有哪些工具、怎么防出错）

然后按方案进入开发。不用装 Python 环境，也不用另配模型 API Key：所有工作由你正在用的 AI 编程工具完成。

## 本地安装

在 Claude Code 中指向本仓库安装 `agent-forge` 插件，或者将 `plugins/agent-forge/skills/agent-prd` 打包为 `.skill` / `.zip` 分发给其他 AI 工具：

```bash
.venv/bin/python tools/package_skill.py agent-prd
```

## 包含的技能

| 技能 | 做什么 |
|---|---|
| `agent-prd` | 追问点子，产出 PRD.md 和 方案.md；回答问题、加新需求 |
| `agent-builder` | 按确认过的方案开发：代码骨架、工具、权限、容错、日志、测试 |

也可以直接点名调用：`/agent-forge:agent-prd`、`/agent-forge:agent-builder`。

## 和 AgentForge（智铸台）引擎的关系

本插件与 AgentForge 引擎共享同一套追问规则、17 项组件确定性选型规则和文档结构。两边产出的 `PRD.md` / `方案.md` 完全互通，可以无缝接着迭代。
