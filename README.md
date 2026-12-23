<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.svg">
  <img src="docs/images/logo.svg" width="96" alt="AgentForge 智铸台 Logo">
</picture>

# AgentForge · 智铸台

**从一句话灵感到可落地的 Agent 架构方案、沙箱试玩、代码审计与开发者交接包**

一个全本地运行的 AI Agent 产品设计、架构推导与代码审计工作台。它用多轮对话与场景模板帮你梳理 PRD，用确定性规则推导 17 项 Harness 核心组件选型与七层架构，支持沙箱交互试玩、Mermaid 拓扑导出与完整开发交接包生成。

[![License: MIT](https://img.shields.io/badge/License-MIT-3b5bdb.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-3776AB.svg)](https://www.python.org/downloads/)
[![React 19 + Vite](https://img.shields.io/badge/Web-React%2019%20%2B%20Tailwind%20v4-0ea5e9.svg)](web/)

</div>

---

## 核心特性与升级亮点

- **双主题现代工作台（Atelier Blueprint / Obsidian Forge）**：全新设计的「蓝图宣纸」浅色与「曜石深空」深色双主题，支持顶部一键切换与系统偏好记忆。
- **全局仪表盘与工作区管理**：首页 KPI 看板实时汇总产品数、审稿均分、待确认问题与累计 Token 用量；支持搜索、状态筛选、网格/列表双视图切换，以及在线重命名与安全删除工作区。
- **内置 6 大垂直场景模板库**：覆盖智能客服工单、研发 PR 评审、论文资料研究、本地门店接待、个人晨间简报与业务指标巡检，点选即一键注入访谈。
- **七层架构可视化与多格式导出**：彩色分层架构卡片 + 实时生成的 **Mermaid 架构拓扑源码**（一键复制或下载 `.mmd`）；支持单独导出 `方案.md`、`plan.json`、`架构.mmd` 以及包含 `ARCHITECTURE.mmd` 与参考组件的完整交接包 `.zip`。
- **更丰富的模型渠道生态**：内置 **DeepSeek、智谱 GLM、Kimi、MiniMax、通义千问 Qwen（DashScope）、OpenRouter、Anthropic、OpenAI 及任意 OpenAI 兼容中转** 可视化网格配置。
- **全局 `⌘K` / `Ctrl+K` 快捷命令面板**：键盘一键检索任意产品工作区、项目检查报告、切换页面与深浅主题。
- **全量保留 17 项 Harness 参考组件与双向引擎**：
  - 正向推导：`点子 / PRD → 需求拆解 → 领域建模 → 17 组件确定性选型 → 七层架构与提示词 → 独立审稿`
  - 反向审计：`已有 Agent 代码库 → Agent 只读读码 → 必选机制覆盖率差距报告 + 反推 PRD`
  - 沙箱试玩：`扮演终端用户对话 → 模拟工具调用 / 人工确认 / 规则拦截 → 标记「这里不对」一键带入加新需求`

---

## 快速开始

### 方式一：本地网页工作台（推荐）

```bash
# 1. 创建虚拟环境并安装依赖（需要 Python 3.10+）
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# 2. 启动本地 Web 工作台（自动打开浏览器）
.venv/bin/python -m blueprint ui
```

> 离线快速预览流程（无需 API Key）：
> ```bash
> .venv/bin/python -m blueprint ui --mock
> ```

macOS 用户也可以直接双击仓库根目录的 **`启动界面.command`**（网页工作台）或 **`启动引擎.command`**（终端引导向导）。

### 方式二：命令行工作流（CLI）

```bash
# 1. 新建产品工作区并立即推导方案
.venv/bin/python -m blueprint init "智能客服助手" "帮电商店铺回复售前售后咨询，退款前需店长确认" --plan

# 2. 追加新需求并升版 PRD（自动复用未变更阶段缓存）
.venv/bin/python -m blueprint revise out/智能客服助手 "新增每周日自动生成客诉周报"

# 3. 导出完整开发者交接包（含参考组件、AI 编程提示词与 ARCHITECTURE.mmd）
.venv/bin/python -m blueprint handoff out/智能客服助手

# 4. 对已有 Agent 项目做代码审计与差距分析
.venv/bin/python -m blueprint audit /path/to/your-agent-project
```

### 方式三：前端二次开发

```bash
# 终端 1：启动引擎 API（离线或配置 .env 后的真实模式）
.venv/bin/python -m blueprint ui --no-browser --mock

# 终端 2：启动 Vite 热更新开发服务器
cd web && npm install && npm run dev

# 构建静态资源到 blueprint/web/static/
cd web && npm run build
```

---

## 项目目录结构

```text
agent-forge/
├── blueprint/                  # Python 推导与审计核心引擎
│   ├── templates.py            # 6 套垂直场景起步模板
│   ├── providers.py            # 9 家主流模型服务商配置与连接检测
│   ├── forward.py / reverse.py # 正向推导 & 反向代码审计引擎
│   ├── handoff.py              # 开发者交接包（含 ARCHITECTURE.mmd）
│   └── web/                    # 零外部依赖本地 HTTP 服务与 API
├── web/                        # React 19 + Tailwind v4 + assistant-ui 前端源码
├── desktop/                    # macOS 原生客户端（Go + Lobe MyGo）
├── s01_agent_loop ~ s17_goal_loop/  # 17 项 Harness 核心机制最小可运行参考实现
├── plugins/agent-forge/        # Claude Code / AI 工具插件（agent-prd & agent-builder）
├── scaffold/                   # 独立 Agent 项目脚手架
├── evals/ & tests/             # 评测集与自动化测试套件
└── docs/                       # 使用文档、架构示例与矢量 Logo 资产
```

---

## 测试验证

```bash
# 运行完整后端与集成测试套件
.venv/bin/python -m pytest -q

# 运行前端类型检查、构建与 Lint
cd web && npm run build && npm run lint
```

---

## 开源许可与致谢

本项目基于 [MIT License](LICENSE) 开源，是在 [`hubooooooo/agent-workshop`](https://github.com/hubooooooo/agent-workshop)（MIT 协议）基础上进行深度功能增强、架构扩展与全新视觉重塑的定制衍生版本。原始版权声明与许可条款完整保留于 [LICENSE](LICENSE)。
