<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.svg">
  <img src="docs/images/logo.svg" width="96" alt="AgentForge 智铸台 Logo">
</picture>

# AgentForge · 智铸台

**一句话灵感 → 可确认的 PRD 与七层架构方案 → 沙箱交互试玩 → 开发者交接包 → 代码审计与持续迭代**

<p>
  <code>Python 3.10+</code> · <code>React 19</code> · <code>TypeScript</code> · <code>Tailwind CSS v4</code> · <code>Vite 8</code> · <code>assistant-ui</code> · <code>Go / MyGo</code> · <code>Zero-Dep HTTP/NDJSON</code> · <code>MIT</code>
</p>

[![License: MIT](https://img.shields.io/badge/License-MIT-3b5bdb.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-3776AB.svg)](https://www.python.org/downloads/)
[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Tailwind%20v4-0ea5e9.svg)](web/)
[![Tests](https://img.shields.io/badge/Tests-583%20passed%20%7C%2088%20subtests-059669.svg)](tests/)

<p>
  <a href="#为什么做-agentforge">核心理念</a> ·
  <a href="#系统架构与核心流水线">架构全景</a> ·
  <a href="#17-项-harness-核心组件矩阵">17 项组件</a> ·
  <a href="#本地安装与启动">快速启动</a> ·
  <a href="#本地-http--ndjson-接口手册">API 手册</a> ·
  <a href="#命令行完整手册cli">CLI 手册</a> ·
  <a href="#功能验收清单">验收清单</a> ·
  <a href="#安全设计与费用护栏">安全与护栏</a> ·
  <a href="#代码入口地图">代码入口</a>
</p>

</div>

---

## 目录

1. [为什么做 AgentForge](#为什么做-agentforge)
2. [相比原版的深度升级亮点](#相比原版的深度升级亮点)
3. [系统架构与核心流水线](#系统架构与核心流水线)
4. [七层架构模型与 17 项 Harness 组件矩阵](#七层架构模型与-17-项-harness-组件矩阵)
5. [内置 6 套垂直场景模板](#内置-6-套垂直场景模板)
6. [9 家模型服务商与渠道支持](#9-家模型服务商与渠道支持)
7. [本地安装与启动](#本地安装与启动)
8. [命令行完整手册（CLI）](#命令行完整手册cli)
9. [本地 HTTP & NDJSON 接口手册](#本地-http--ndjson-接口手册)
10. [产品工作区结构与交接包规范](#产品工作区结构与交接包规范)
11. [功能验收清单](#功能验收清单)
12. [安全设计与费用护栏](#安全设计与费用护栏)
13. [代码入口地图](#代码入口地图)
14. [测试、评测与功能排期](#测试评测与功能排期)
15. [常见问题（FAQ）](#常见问题faq)
16. [开源许可与致谢](#开源许可与致谢)

---

## 为什么做 AgentForge

做 AI Agent 产品时，最容易踩的坑不是“模型不够聪明”，而是**在没想清边界、权限、容错与可观测性之前就直接开始写代码**，或者把所有复杂机制（多 Agent、记忆、工作流、MCP）一股脑堆进第一版。

**AgentForge（智铸台）** 围绕一条核心工程等式构建：

```text
Agent   = 模型（已训练好的智能） + Harness（你构建的工程载具）
Harness = 工具（Tools） + 知识（Knowledge） + 观察（Observation） + 行动接口（Action） + 权限（Permissions）
```

AgentForge 是一个**全本地运行、数据不出本机目录**的 Agent 产品设计、架构推导与代码审计工作台。它的三条核心原则是：

1. **宁可留下待确认问题，绝不替你编造需求**：推导中凡是输入没有明确给出的目标、边界、合规红线，一律进入「待确认清单」，避免 AI 脑补把开发方向带偏。
2. **模型只做语义判断，规则决定组件选型**：17 个 Harness 组件选与不选由确定性规则引擎计算（[blueprint/rules.py](blueprint/rules.py)），相同的特征判断永远产出一致的选型结果，恪守「最小必要」原则。
3. **先沙箱验证、再导出交接、最后用代码审计闭环**：方案生成后可直接扮演终端用户试玩验证，一键导出包含参考实现、AI 编程提示词与 Mermaid 架构图的交接包；代码写完后还能用反向审计对照 PRD 检查差距。

> **适用边界**：适合「AI 自主理解输入、调用工具、受边界约束地执行动作并交付结果」的 Agent 产品（智能客服、代码评审、研究分析、个人效率管家、运维巡检等）。普通静态网站、纯 CRUD 管理后台或确定性批处理脚本不建议强行套用 Agent 架构。

---

## 相比原版的深度升级亮点

本项目基于 MIT 协议的 [`hubooooooo/agent-workshop`](https://github.com/hubooooooo/agent-workshop) 全量保留核心机制并进行深度重构与能力升级：

| 维度 | 升级前 | AgentForge（智铸台）升级后 |
| --- | --- | --- |
| **视觉与主题系统** | 单一灰白浅色主题，Tailwind 深色变体被强制关闭 | 全新 **Atelier Blueprint（蓝图宣纸）** × **Obsidian Forge（曜石深空）** 双主题体系，支持一键切换与 `localStorage` / 系统偏好无闪烁恢复 |
| **品牌与矢量标识** | 静态位图 Logo | 原创几何棱镜星火双主题 SVG 矢量标识（[logo.svg](docs/images/logo.svg) / [logo-dark.svg](docs/images/logo-dark.svg)）及内联 SVG Favicon |
| **首页工作台** | 简单列表页 | 4 格全局 KPI 仪表盘（产品数、审稿均分、待确认问题、累计 Token/调用消耗）+ 搜索/状态筛选 + 网格/列表双视图切换 |
| **工作区管理** | 仅支持新建与打开文件夹 | 新增在线 **重命名产品** 与带防路径穿越校验的 **安全删除工作区**（含运行中任务保护与二次确认弹窗） |
| **冷启动体验** | 仅 3 条纯文本示例句 | 新增 [blueprint/templates.py](blueprint/templates.py) **6 套垂直场景模板库**，支持在首页与新建页一键注入访谈 |
| **架构与导出能力** | 仅支持整包导出 `.zip` | 新增彩色七层架构卡片栈、**Mermaid 拓扑源码预览/一键复制**、工具清单按权限筛选、单文件导出（`方案.md` / `plan.json` / `架构.mmd`）及交接包内置 `ARCHITECTURE.mmd` |
| **全局交互效率** | 仅支持侧边栏逐级点击 | 新增全局 **`⌘K` / `Ctrl+K` 快捷命令面板**，键盘瞬间搜索产品、检查报告、页面与主题切换 |
| **模型生态支持** | 7 家服务商下拉框 | 扩展至 **9 家服务商可视化卡片网格**，新增 **通义千问 Qwen（DashScope）** 与 **OpenRouter（多模型聚合）** 预设与渠道标签 |

---

## 系统架构与核心流水线

### 系统全景架构

```mermaid
flowchart LR
    subgraph Client["前端与多端入口"]
        WEB["Web 工作台 (React 19 + Tailwind v4)"]
        DESK["macOS 原生桌面端 (Go + MyGo)"]
        CLI["命令行工具 (python -m blueprint)"]
        PLUGIN["AI 工具插件 (agent-prd / agent-builder)"]
    end

    subgraph Server["本地服务层 (零第三方 Web 框架 · 仅监听 127.0.0.1)"]
        API["REST API (/api/*)"]
        SSE["NDJSON 流式对话 (/api/chat/*)"]
        JOBS["后台任务管理器 (断点续跑 + 单产品互斥锁)"]
    end

    subgraph Engine["核心推导与审计引擎 (blueprint/)"]
        FWD["正向推导 7 阶段管线"]
        REV["反向代码审计 4 阶段管线"]
        PLAY["沙箱试玩模拟器 (allow / ask / deny)"]
        RULE["确定性选型规则引擎 (17 Harness 组件)"]
        HAND["交接包 & Mermaid 架构生成器"]
    end

    subgraph Storage["本地持久化工作区 (out/)"]
        WS["out/<产品名>/ (PRD.md / 方案.md / plan.json / prd/ / skeleton/)"]
        AUD["out/audit-<项目>/ (差距报告.md / 建议PRD.md / inventory.json)"]
        ENV[".env (本机模型密钥 · 永不入库/不上传)"]
    end

    WEB & DESK --> API & SSE
    CLI --> FWD & REV & HAND
    API & SSE --> JOBS
    JOBS --> FWD & REV
    SSE --> PLAY
    FWD & REV --> RULE
    FWD & PLAY & HAND --> WS
    REV --> AUD
    Engine -.->|HTTPS / Anthropic 或 OpenAI 协议| LLM["9 家大模型服务商"]
    ENV -.-> Engine
```

### 1. 正向推导 7 阶段流水线（点子 / PRD → 完整方案）

| 阶段 | 模块 | 核心职责 | 是否调模型 |
| --- | --- | --- | --- |
| **① 需求拆解** | `extract` | 从点子或 PRD 中提炼 6 个硬事实（目标/用户/核心闭环/交付物/边界/约束）、14 项布尔特征证据与未知项 | 是 |
| **② 领域建模** | `model` | 将需求映射到 Harness 五要素（工具、知识、观察、行动接口、权限） | 是 |
| **③ 组件选型** | `rules.py` | 按固定确定性规则计算 17 项组件决策（`必选` / `二期` / `待确认` / `放弃`） | **否（纯规则）** |
| **④ 架构设计** | `plan_agent.py` | Agent 自主查阅组件参考文档，产出七层架构、工具清单（含权限级别）、系统提示词草案、记忆/降级/可观测/测试方案并自检 | 是 |
| **⑤ 独立审稿** | `review` | 切换批判视角挑出方案矛盾与边界漏洞并打分（0–100）；未通过时自动打回重写一轮 | 是 |
| **⑥ 大白话分流** | `plain.py` | 将待确认问题改写为通俗提问、合并重复项、关键问题置顶，并将纯工程备注分流给开发者 | 是 |
| **⑦ 自动回填 PRD** | `prd_fill.py` | 将对话确认的事实与结论回填进 `PRD.md` 第 2–5 节（带隐藏标记，不污染下次推导输入） | 是 |

> 每个阶段均带输入哈希缓存：重新推导或 `revise` 升版时，**未受影响的阶段自动命中缓存，不重复扣费**；任务中途报错或中断也可从断点直接续跑。

### 2. 反向代码审计 4 阶段流水线（已有代码库 → 差距报告）

| 阶段 | 核心动作 | 说明 |
| --- | --- | --- |
| **① 静态盘点** | 扫描文件树、依赖清单与代码入口（`scanner.py`） | 纯本机执行，不调模型，自动跳过 `.env`、私钥与依赖目录 |
| **② Agent 读码** | 只读 Agent 按需翻阅源码，反推产品定位并逐项核实 17 个组件的真实实现信号 | 可加 `--fast` 退化为纯正则快速扫描 |
| **③ 对照打分** | 用同一套确定性规则推导「该项目本该有哪些机制」，与代码现状对比计算必选组件信号覆盖率 | 重查（`recheck`）默认沿用上次特征判断，消除模型波动 |
| **④ 独立复核** | 批判视角复核报告中的误判或证据不足项，并输出一份反推的 `建议PRD.md` | 便于直接转入正向迭代 |

### 3. 沙箱试玩（Playground）反馈闭环

在产品详情页进入「沙箱试玩」后，Agent 会依据当前方案的系统提示词、工具清单与权限规则扮演产品本身，你则扮演终端用户与其对话：

- **模拟工具调用（`allow`）**：展示拟真的工具调用卡片（工具名、输入参数与模拟返回结果），不触碰真实外部系统。
- **人工审批拦截（`ask`）**：触发敏感操作时停下并高亮「要先问人确认」卡片。
- **安全红线拦截（`deny`）**：触发禁止事项时展示「按规则拦下」卡片。
- **一键回流需求迭代**：对任意回复点「这里不对」记下期望行为，完成后点「带去加新需求 →」自动填入「加新需求」输入框，驱动 PRD 升版与方案重推。

---

## 七层架构模型与 17 项 Harness 组件矩阵

### 七层 Agent 架构模型

| 层级 | 名称 | 核心问题 | 典型内容 |
| --- | --- | --- | --- |
| **①** | 交互层 | 谁在用、怎么用？ | CLI / Web / App / API / 微信；同步或异步；人机比 |
| **②** | 产品层 | 产品外壳是什么？ | 会话管理、请求路由、账户鉴权、业务逻辑 |
| **③** | Agent 编排层 | Harness 如何运转？ | 循环、工具分发、权限、钩子、记忆、技能、压缩、子 Agent、目标闭环 |
| **④** | 模型层 | 智能从哪来？ | 主模型、辅助模型、路由策略、Fallback 降级与成本控制 |
| **⑤** | 能力集成层 | 如何触达外部世界？ | 领域内部工具、MCP Server、知识库检索、第三方 API |
| **⑥** | 数据层 | 什么需要持久化？ | 记忆库、任务状态、会话历史、执行轨迹、日志与指标 |
| **⑦** | 基础设施层 | 如何部署运行？ | 单进程 / 服务 / 多 Agent 团队、沙箱隔离、队列、定时调度、监控 |

### 17 项 Harness 核心组件（全部附带可运行参考实现）

每个组件在仓库根目录都有独立目录，包含原理讲解 `README.md`、架构图示与最小可运行 `code.py`：

| 编号 | 组件名 | 所属域 | 一句话本质 | 何时必选（触发特征） | 生产级要点 | 参考实现 |
| --- | --- | --- | --- | --- | --- | --- |
| `s01` | **Agent Loop** | 行动域 | 最小可运行闭环 | 一切基础（恒选） | 重试、超时、Token 上限、`stop_reason` 完整处理 | [s01_agent_loop](s01_agent_loop/README.md) |
| `s02` | **工具系统** | 行动域 | 循环不变，工具可增 | 调用外部系统/数据源（恒选） | 严格 JSON Schema、参数校验、统一错误回传 | [s02_tool_use](s02_tool_use/README.md) |
| `s03` | **权限系统** | 约束域 | 先划边界，再给自由 | 涉及破坏性/敏感操作（`destructive_ops`） | 白名单/黑名单、二次确认、审计日志、默认拒绝 | [s03_permission](s03_permission/README.md) |
| `s04` | **钩子系统** | 约束域 | 挂循环上，不写循环里 | 需要审计、拦截、埋点（`audit_needed`） | `PreToolUse` 可阻断、`PostToolUse` 可观察、异常隔离 | [s04_hooks](s04_hooks/README.md) |
| `s05` | **任务规划** | 认知域 | 先计划后执行 | 多步骤需跟踪进度（`multi_step`） | 计划持久化、状态流转、进度可查询 | [s05_todo_write](s05_todo_write/README.md) |
| `s06` | **子 Agent** | 上下文域 | 全新消息列表，隔离噪声 | 上下文会爆或可并行探索（`context_heavy`） | 独立消息上下文、最终结论回传、超时回收 | [s06_subagent](s06_subagent/README.md) |
| `s07` | **技能加载** | 认知域 | 用到时再加载 | 领域知识库庞大（`large_knowledge`） | 目录索引先行、按需展开全文、版本管理 | [s07_skill_loading](s07_skill_loading/README.md) |
| `s08` | **上下文压缩** | 上下文域 | 长上下文腾空间 | 长会话或工具输出极大（`long_sessions`） | 分层裁剪工具输出 + 历史摘要、保留权威指令 | [s08_context_compact](s08_context_compact/README.md) |
| `s09` | **记忆系统** | 认知域 | 记住该记的，忘掉该忘的 | 跨会话记忆偏好/决策（`cross_session_memory`） | 筛选 → 提取 → 整合三子系统、冲突时用户指令优先 | [s09_memory](s09_memory/README.md) |
| `s10` | **任务系统** | 协作域 | 大目标拆小任务并持久化 | 目标需持久化断点续跑（`persistent_goals`） | 文件持久化、依赖图（`blockedBy`）、并发原子锁 | [s10_task_system](s10_task_system/README.md) |
| `s11` | **后台任务** | 协作域 | 慢操作丢后台 | 有分钟级慢操作不阻塞主流程（`slow_operations`） | 线程池/队列、完成通知注入、超时清理 | [s11_background_tasks](s11_background_tasks/README.md) |
| `s12` | **定时调度** | 协作域 | 到点自动触发 | 需要定时自治触发（`scheduled`） | 持久化调度表、幂等去重、会话级作用域 | [s12_cron_scheduler](s12_cron_scheduler/README.md) |
| `s13` | **Agent 团队** | 协作域 | 队友分工协作 | 多任务并行且隔离工作区（`parallel_isolated`） | 原子认领、Worktree 隔离、异步邮箱、优雅关停 | [s13_agent_teams](s13_agent_teams/README.md) |
| `s14` | **MCP 插件** | 行动域 | 外部工具接入同一工具池 | 接入外部工具生态（`external_ecosystem`） | 动态工具发现、`mcp__server__tool` 命名空间、断连降级 | [s14_mcp_plugin](s14_mcp_plugin/README.md) |
| `s15` | **集成 Harness** | 编排域 | 多机制归一循环 | 必选的可选组件 ≥ 3 个时自动触发 | 单一循环、动态组装提示词与工具池、跨模块协调 | [s15_integrated_harness](s15_integrated_harness/README.md) |
| `s16` | **工作流运行时** | 编排域 | 编排形状固定就写进代码 | 明确固定阶段序列无需临场决策（`fixed_orchestration`） | 代码拥有控制流、生命周期事件、Journal 断点续跑 | [s16_workflow_runtime](s16_workflow_runtime/README.md) |
| `s17` | **目标闭环** | 认知域 | 目标决定循环何时停止 | 需独立评估器判断何时完成（`auto_completion`） | 独立 Evaluator、目标不可达或超限时交还控制权 | [s17_goal_loop](s17_goal_loop/README.md) |

### 6 条产品交付验收标准

每个由 AgentForge 推导的方案与交接包都对齐 6 条工程标准：

- **可运行**：一条命令可启动，配置与密钥全部外置（`.env` / `config.yaml`）。
- **可容错**：工具失败、模型幻觉、接口超时、越权尝试均有明确降级路径。
- **可观测**：结构化日志、关键业务指标、完整执行轨迹可追踪。
- **可测试**：核心循环、工具分发有单测，权限与安全有边界用例。
- **可部署**：明确单进程 / 服务 / 多 Agent 团队部署形态与启动说明。
- **可度量**：对齐 PRD 的可量化成功指标与采集方式。

---

## 内置 6 套垂直场景模板

在 [blueprint/templates.py](blueprint/templates.py) 中预置了 6 套高频落地场景，在首页空状态和「新建产品」页面可直接一键注入需求访谈：

| 模板 ID | 场景分类 | 模板名称 | 核心能力与内置红线 |
| --- | --- | --- | --- |
| `support-triage` | 客户服务 | **智能客服与工单分流** | 知识库答疑 + 查订单物流；退款/改地址/客诉升级须店长确认，禁止未授权承诺 |
| `code-review-guardian` | 软件研发 | **研发 PR 代码评审助手** | 自动读取 Git Diff 按安全/边界/性能/规范分级评审；只评论，严禁自动合并 |
| `research-analyst` | 知识研究 | **论文与资料深度研究助手** | 批量拆解 PDF/报告对比观点并输出带溯源引用的综述；禁止编造文献或数据 |
| `store-concierge` | 本地商业 | **门店预约与会员运营助理** | 查今日商品库存、答过敏原、记熟客偏好并接预留单；大额定制/调价须店主审批 |
| `daily-briefing` | 个人提效 | **个人效率与每日简报管家** | 每日 8:30 自动汇总邮件/日程/待办并起草回复；任何外发邮件和改日程须先确认 |
| `ops-anomaly-watch` | 数据运营 | **业务指标巡检与告警 Agent** | 定时巡检转化率与客诉指标、异常自动下钻归因；仅允许只读查库，严禁写库或回滚 |

---

## 9 家模型服务商与渠道支持

支持 **Anthropic Messages** 与 **OpenAI Chat Completions** 双协议（[blueprint/providers.py](blueprint/providers.py)），在 Web 端「模型设置」可视化卡片中一键切换并在线测通：

| Key | 服务商 | 协议格式 | 默认模型 | 渠道特性 |
| --- | --- | --- | --- | --- |
| `deepseek` | **DeepSeek（推荐）** | `anthropic` | `deepseek-v4-flash` | 推荐 · 国内直连 · 性价比高 |
| `glm` | **智谱 GLM** | `anthropic` | `glm-5.2` | 国内直连 |
| `kimi` | **Kimi 月之暗面** | `anthropic` | `kimi-k2.7-code` | 国内直连 |
| `minimax` | **MiniMax** | `anthropic` | `MiniMax-M3` | 国内直连 |
| `qwen` | **通义千问 Qwen（DashScope）** | `openai` | `qwen-plus` | 国内直连（新增） |
| `openrouter` | **OpenRouter** | `openai` | `anthropic/claude-sonnet-4` | 多模型聚合（新增） |
| `anthropic` | **Anthropic 官方** | `anthropic` | `claude-sonnet-4-6` | 原厂接口 |
| `openai` | **OpenAI（GPT）** | `openai` | `gpt-6-luna` | 原厂接口 |
| `openai-compat` | **OpenAI 格式中转 / 本地网关** | `openai` | `gpt-6-luna` | 自定义 Base URL（兼容 OneAPI / vLLM / Ollama 等） |

---

## 本地安装与启动

### 环境要求

- **必需**：Python **3.10 及以上**（后端 Web 服务仅使用 Python 标准库，核心依赖仅 `anthropic`、`python-dotenv`、`pyyaml`、`pytest`）。
- **可选（仅前端二次开发）**：Node.js 20+ 与 npm（生产构建产物已内置于 `blueprint/web/static/`，普通用户无需安装 Node）。
- **可选（仅编译 macOS 桌面版）**：Go 1.23+ 与 Lobe MyGo。

### 方式一：本地 Web 工作台（推荐）

```bash
git clone https://github.com/yuezehan49-dot/agent-forge.git
cd agent-forge

# 创建虚拟环境并安装依赖
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# 1）离线演示模式（零费用、无需 API Key，快速体验完整 UI 与全流程）
.venv/bin/python -m blueprint ui --mock

# 2）正常模式（启动后在浏览器「模型设置」页填入 API Key 即可）
.venv/bin/python -m blueprint ui
```

默认监听 `http://127.0.0.1:8765/`（端口冲突时自动向后顺延查找空闲端口），并自动打开系统默认浏览器。按 `Ctrl+C` 停止服务。

### 方式二：macOS 零命令行双击启动

仓库根目录提供了两个 macOS 一键启动脚本：

- **`启动界面.command`**：自动检测/安装 Python、初始化 `.venv` 并打开浏览器 Web 工作台。
- **`启动引擎.command`**：终端一问一答引导向导（[tools/wizard.py](tools/wizard.py)）。

> 首次双击如被 macOS 拦截，请右键文件 → 选择「打开」→ 确认运行一次即可。

### 方式三：前端二次开发（热更新）

```bash
# 终端 1：启动本地 API 引擎（不自动开浏览器）
.venv/bin/python -m blueprint ui --no-browser --mock

# 终端 2：启动 Vite 热更新开发服务（自动代理 /api/* 到 127.0.0.1:8765）
cd web
npm ci
npm run dev

# 修改完成后构建静态产物到 blueprint/web/static/ 并运行静态检查
npm run build && npm run lint
```

### 方式四：Claude Code / 通用 AI 工具技能包

插件位于 [plugins/agent-forge/](plugins/agent-forge/)，包含 `agent-prd`（对话产出 PRD 与方案）和 `agent-builder`（按方案开发代码骨架）两个技能。也可以单独打包为通用 `.skill` / `.zip` 分发给任意 AI 工具：

```bash
.venv/bin/python tools/package_skill.py agent-prd -o dist/
```

### 方式五：macOS 原生桌面客户端（预览）

桌面端源码位于 [desktop/](desktop/)，以 Go + Lobe MyGo 实现原生界面，启动时自动拉起本地 `python -m blueprint ui --no-browser --port 0` 作为后台引擎，对话与产品工作区和 Web 版完全互通。构建说明见 [desktop/README.md](desktop/README.md)。

---

## 命令行完整手册（CLI）

所有命令均通过 `.venv/bin/python -m blueprint <子命令>` 执行：

| 命令 | 用途 | 常用参数与示例 |
| --- | --- | --- |
| `ui` | 启动本地 Web 工作台 | `blueprint ui [--port 8765] [--no-browser] [--mock]` |
| `init` | 产品循环①：创建产品工作区 | `blueprint init "智能客服" "帮电商店铺回复售前售后咨询" --plan` |
| `plan` | 正向推导：点子/PRD → 完整方案 | `blueprint plan idea.md [-o out/xxx] [--resume] [--mock] [--model <id>]` |
| `revise` | 产品循环③：追加新需求、PRD 升版并重推 | `blueprint revise out/智能客服 "新增客诉周报" [--quick \| --no-plan]` |
| `verify` | 产品循环④：对照 PRD 审计 `skeleton/` 骨架 | `blueprint verify out/智能客服 [--fast]` |
| `handoff` | 打包完整开发者交接包 `.zip` | `blueprint handoff out/智能客服 [-o 交接包.zip]` |
| `audit` | 反向审计：扫描任意外部 Agent 项目 | `blueprint audit ./my-agent [--prd prd.md] [--fast] [--rejudge] [--resume]` |
| `eval` | 运行正向与反向离线/真实评测题 | `blueprint eval [--real] [--real-audit] [--repeat 3]` |

公共费用护栏与模型覆盖参数（适用于推导/审计/迭代命令）：

- `--model <MODEL_ID>`：临时覆盖 `.env` 中的默认模型。
- `--max-calls <N>`：单次任务最大模型调用次数（默认 `40`，`--fast` 模式 `16`）。
- `--max-tokens <N>`：单次任务最大 Token 总预算（默认 `1,500,000`，`--fast` 模式 `400,000`）。
- `--resume`：从中断的阶段继续执行，复用已完成阶段的产物。
- `--mock`：离线启发式占位模式，不产生模型调用费用。

---

## 本地 HTTP & NDJSON 接口手册

服务端由 [blueprint/web/server.py](blueprint/web/server.py) 实现，只监听 `127.0.0.1`，所有 `POST` / `DELETE` 请求均校验 `Host` 与 `Origin` 同源。

### 1. 系统、仪表盘与模板

| 方法与路径 | 说明 | 返回关键字段 |
| --- | --- | --- |
| `GET /api/settings` | 获取当前模型配置（Key 仅返回掩码）与 9 家服务商清单 | `mock`, `configured`, `provider`, `model`, `key_masked`, `providers[]` |
| `POST /api/settings` | 在线测试连接并写入本机 `.env`（保留无关配置项） | `ok`, `message` |
| `GET /api/dashboard` | 工作台全局统计指标（纯只读，不调模型） | `product_count`, `planned_count`, `review_passed_count`, `avg_review_score`, `total_unknowns`, `audit_count`, `total_calls`, `total_tokens` |
| `GET /api/templates` | 获取内置 6 套垂直场景起步模板 | `templates[]`（含 `id`, `name`, `category`, `tagline`, `tags`, `idea`） |

### 2. 产品工作区与版本迭代

| 方法与路径 | 说明 | 请求 / 返回说明 |
| --- | --- | --- |
| `GET /api/products` | 列出 `out/` 下全部产品摘要（按更新时间倒序） | `products[]`（含 `version`, `unknowns`, `review_score`, `required_components`, `one_liner`） |
| `POST /api/products` | 创建新产品工作区并启动后台推导任务 | Body: `{ name, idea }` → `201 { slug, job }` |
| `GET /api/products/{slug}` | 获取产品详情、完整方案视图（含 `mermaid` 源码）、用量与最新任务 | `plan`, `usage`, `job`, `answer_intro` |
| `POST /api/products/{slug}/plan` | 触发（或断点续跑）方案推导 | 返回 `{ job }` |
| `POST /api/products/{slug}/answers` | 将已确认回答写进 PRD 第 6 节并重新推导 | Body: `{ answers: [{ question, answer }] }` → `{ job }` |
| `POST /api/products/{slug}/revise` | PRD 升版追加新需求并增量重推，返回选型差异 | Body: `{ title, requirement }` → `{ job }` |
| `POST /api/products/{slug}/rename` | 更新 `PRD.md` 中的产品名称（目录 `slug` 保持稳定） | Body: `{ name }` → `{ slug, name }` |
| `DELETE /api/products/{slug}` | 安全删除产品工作区（兼容 `POST .../delete`） | 运行中任务拒绝删除，禁止路径穿越 → `{ ok, slug }` |
| `GET /api/products/{slug}/history` | 获取版本演进表、迭代日志与历史快照列表 | `current`, `versions[]`, `log[]`, `snapshots[]` |
| `GET /api/products/{slug}/prd?v=N` | 读取当前或指定历史版本 `V{N}` 的 PRD 原文 | `{ version, text, current }` |
| `POST /api/products/{slug}/reveal` | 在系统文件管理器（Finder / Explorer）中打开工作区目录 | `{ ok: true }` |

### 3. 导出与交接包

| 方法与路径 | 说明 | Content-Type |
| --- | --- | --- |
| `GET /api/products/{slug}/handoff` | 下载完整交接包 `<产品名>-交接包-V{n}.zip`（含 `ARCHITECTURE.mmd` 与参考组件） | `application/zip` |
| `GET /api/products/{slug}/export?format=markdown` | 单文件导出 `方案.md` | `text/markdown; charset=utf-8` |
| `GET /api/products/{slug}/export?format=mermaid` | 单文件导出七层架构 Mermaid 拓扑源码 `.mmd` | `text/plain; charset=utf-8` |
| `GET /api/products/{slug}/export?format=json` | 单文件导出结构化 `plan.json` | `application/json; charset=utf-8` |

### 4. 流式对话与试玩（NDJSON Streaming）

所有流式接口均以 `application/x-ndjson; charset=utf-8` 逐行推送 JSON 事件（`text` / `tool` / `data` / `suggestions` / `error` / `done`），支持前端随时 `AbortController` 停止生成并自动结算用量：

| 方法与路径 | 说明 |
| --- | --- |
| `POST /api/chat/intake` | 新建产品多轮需求访谈，信息充分后触发 `confirm_product` 确认卡片 |
| `POST /api/products/{slug}/chat` | 待确认问题逐题对话（支持「帮我想想」与「跳过这题」），结束后触发 `confirm_answers` 卡片 |
| `POST /api/products/{slug}/revise-chat` | 加新需求对话（最多追问 1 题），结束后触发 `confirm_revision` 变更草稿卡片 |
| `POST /api/products/{slug}/play-intro` | 按方案指纹缓存生成试玩角色、开场白与建议测试句 |
| `POST /api/products/{slug}/play` | 沙箱试玩流式对话，输出文本回复与 `play_step`（工具调用 / 人工确认 / 规则拦截）卡片 |
| `GET /api/products/{slug}/conversations` | 读取已持久化的回答/加需求/试玩对话与「这里不对」笔记 |
| `POST /api/products/{slug}/conversations/{kind}` | 持久化对话会话或试玩笔记（`answers` / `revise` / `play` / `notes`） |

### 5. 外部项目审计与任务查询

| 方法与路径 | 说明 |
| --- | --- |
| `GET /api/audits` | 列出所有检查过的外部项目与覆盖率摘要 |
| `POST /api/audits/pick-folder` | 调用 macOS 原生文件夹选择器（`osascript`） |
| `POST /api/audits` | 发起新的外部项目只读审计任务（`{ path }`） |
| `GET /api/audits/{slug}` | 获取差距报告、反推需求文档、覆盖率与运行状态 |
| `POST /api/audits/{slug}/run` | 重跑审计：`mode` 支持 `recheck`（沿用特征判断）/ `rejudge`（重新判断）/ `resume`（断点续跑） |
| `POST /api/audits/{slug}/reveal` | 打开审计结果目录 |
| `GET /api/jobs/{id}?since=N` | 轮询后台推导/审计任务状态、实时日志与完成结果 |

---

## 产品工作区结构与交接包规范

### 本地工作区结构（`out/<产品名>/`）

```text
out/<产品名>/
├── PRD.md                # 当前版本需求文档（含版本表、已回答问题与待消化新需求）
├── prd/
│   ├── V1.md             # 历史版本只读快照
│   └── V2.md
├── 方案.md               # 完整可读的技术架构方案（含 Mermaid 图、工具表、提示词、审稿意见）
├── plan.json             # 方案结构化 JSON（供 Web/桌面端与脚本消费）
├── stages/               # 各推导阶段输入哈希缓存（支持断点续跑与增量重推）
├── conversations.json    # Web 与桌面端共用的对话持久化与试玩反馈笔记
├── usage.json            # 累计模型调用次数与 Token 消耗账单
├── 迭代记录.md            # 每一轮需求变更、选型差异与验证记录
├── skeleton/             # AI 编程工具落地的独立可运行产品代码骨架
└── verify/               # blueprint verify 对照 PRD 验收 skeleton/ 的差距报告
```

### 导出交接包内容（`<产品名>-交接包-V<n>.zip`）

```text
<产品名>-交接包/
├── 交接说明.md                # 一句话定位、必选组件清单、待确认问题与开发起步指南
├── 给AI编程工具的提示词.md      # 可直接粘贴给 Claude Code / Cursor / Codex 的结构化开发提示词
├── ARCHITECTURE.mmd          # 七层架构 Mermaid 拓扑源码（可直接渲染或插入飞书/Notion）
├── PRD.md                    # 需求文档
├── 方案.md                   # 架构与选型方案
├── plan.json                 # 结构化方案数据
├── 迭代记录.md & prd/         # 版本演进全记录
├── skeleton/                 # 已有代码骨架（自动剔除 .venv / node_modules / .env / 密钥文件）
└── 参考组件/                  # 仅打包第一版必选组件（及其运行依赖）的 README.md + code.py + LICENSE
```

---

## 功能验收清单

完成本地安装后，可按以下 10 步完整验收所有核心与升级功能（前 7 步在 `--mock` 离线模式下即可零成本验证）：

1. **离线启动与双主题切换**：运行 `.venv/bin/python -m blueprint ui --mock`，访问首页后点击左侧边栏顶部的日月图标，验证 **蓝图宣纸（浅色）** 与 **曜石深空（深色）** 切换顺畅，刷新页面后主题保持不变。
2. **场景模板一键起步**：在首页空状态或「新建产品」页面点选任意场景模板（如「智能客服与工单分流」），验证需求文案自动填充至输入框并可发起多轮需求访谈，最终弹出「需求草稿」确认卡并启动 7 阶段推导。
3. **全局 KPI 仪表盘与视图切换**：返回「工作台」首页，验证顶部 4 格 KPI 卡片（产品数、审稿均分、待确认问题、累计模型消耗）正确渲染；测试关键字搜索、状态胶囊筛选与「网格 / 列表」视图切换。
4. **`⌘K` 快捷命令面板**：按下 `⌘K`（Windows 按 `Ctrl+K`），验证弹出命令面板，可通过方向键与回车快速搜索产品、切换页面或切换深浅主题。
5. **方案详览与 Mermaid 导出**：进入产品页，验证：
   - 概览页展示审稿评分进度条、组件选型彩色分布条与多格式导出按钮；
   - 「架构与工具」页展示彩色七层架构卡片、Mermaid 源码折叠预览与「复制 Mermaid / `.mmd` 下载」按钮，工具清单可按 `直接执行 / 需人确认 / 禁止` 筛选；
   - 「提示词与策略」页支持一键复制系统提示词。
6. **工作区重命名与删除**：在首页卡片或产品页顶栏测试「重命名」（同步更新 `PRD.md` 与界面标题，目录 slug 稳定），并对测试产品执行「删除」（需二次确认，删除后磁盘对应目录消失）。
7. **交接包完整性与安全过滤**：点击「导出交接包」，解压验证包含 `交接说明.md`、`给AI编程工具的提示词.md`、`ARCHITECTURE.mmd`、`PRD.md`、`方案.md`、`参考组件/`，且不含对话缓存或 `.env` 凭据。
8. **模型设置与真实连接**：进入「模型设置」，在 9 家服务商可视化网格中任选一家（如 DeepSeek、通义千问 Qwen 或 OpenRouter），填入 API Key 点击「测试连接并保存」，确认仅本机 `.env` 被写入且页面只显示脱敏掩码。
9. **沙箱试玩 → 反馈回流**：在产品页进入「沙箱试玩」，观察模拟工具调用/人工确认/拦截卡片；对回复点击「这里不对」记下意见，点击「带去加新需求 →」验证自动带入加新需求输入框并可完成 PRD 升版。
10. **外部项目只读审计**：在「项目检查」页选择一个本地 Agent 代码目录，验证只读读码后生成必选组件覆盖率进度条、差距报告与反推需求文档。

---

## 安全设计与费用护栏

### 本地安全边界

- **严格仅监听本机回环地址**：HTTP 服务硬编码绑定 `127.0.0.1`，不向局域网或公网暴露端口。
- **防跨站与 DNS Rebinding**：所有请求校验 `Host` 头，所有 `POST` / `DELETE` 请求额外校验 `Origin` 头与 `Content-Type`，单次请求体限制 1 MB。
- **密钥隔离与脱敏**：API Key 只保存在本机 `.env`（已加入 `.gitignore`），`/api/settings` 仅返回 `sk-a…1234` 形式掩码，绝不暴露明文给前端或构建产物。
- **只读审计与凭据拦截**：代码审计 Agent 仅具备只读文件工具，禁止修改或执行目标项目代码，并自动屏蔽 `.env`、`.pem`、`.key`、`credentials` 等敏感文件；交接包打包时同样剔除 `.venv`、`node_modules`、隐藏凭据目录与环境文件。
- **路径穿越防护**：所有产品 `slug` 与工作区删除、静态资源读取均执行 `Path.resolve()` 父目录边界校验与符号链接检查。

### 费用护栏与环境变量

- **双层预算熔断**：引擎内建 `Budget(max_calls, max_tokens)` 硬上限，默认单次推导/审计最多 40 次调用、150 万 tokens，触达即安全熔断并保留已完成阶段；再次点击「继续推导」可无缝续跑。
- **常用环境变量（可配置于 `.env`）**：

| 变量名 | 默认值 | 说明 |
| --- | --- | --- |
| `API_FORMAT` | `anthropic` | 接口协议：`anthropic` 或 `openai` |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | — | 模型服务商 API Key |
| `ANTHROPIC_BASE_URL` / `OPENAI_BASE_URL` | 各服务商默认地址 | 自定义接口地址或中转地址（OpenAI 格式填至 `/v1`） |
| `MODEL_ID` | 服务商推荐模型 | 覆盖默认推理模型名称 |
| `BLUEPRINT_OUT` | `<仓库根目录>/out` | 自定义产品工作区与审计结果存储根目录 |
| `BLUEPRINT_TIMEOUT` | SDK 默认 | 单次模型请求超时时间（秒），大模型长推理可设为 `300` |
| `BLUEPRINT_MAX_OUTPUT_TOKENS` | `16384` | 模型单次输出 Token 上限 |

---

## 代码入口地图

```text
agent-forge/
├── blueprint/                        # Python 核心引擎与本地 Web 服务
│   ├── __init__.py / __main__.py     # 包版本与 python -m blueprint 入口
│   ├── cli.py                        # 全部 CLI 子命令（init/plan/revise/verify/handoff/audit/ui/eval）
│   ├── forward.py / plan_agent.py    # 正向 7 阶段推导管线与架构设计 Agent
│   ├── reverse.py / audit_agent.py   # 反向 4 阶段代码审计与只读读码 Agent
│   ├── rules.py                      # 17 项 Harness 组件确定性选型规则引擎
│   ├── knowledge/__init__.py         # 五要素、硬事实、特征表、17 组件与七层架构知识库
│   ├── knowledge/prompts/*.md        # 各阶段与对话系统提示词模板
│   ├── templates.py                  # 6 套垂直场景起步模板
│   ├── providers.py / openai_compat.py # 9 家模型服务商预设与 OpenAI 协议兼容适配器
│   ├── chat.py / playground.py       # 需求访谈、答疑、迭代与沙箱试玩流式引擎
│   ├── handoff.py / render.py        # 开发者交接包打包、Markdown 与 Mermaid 架构图渲染
│   ├── workspace.py                  # 工作区创建、PRD 升版、重命名、安全删除与快照管理
│   └── web/
│       ├── server.py                 # 零第三方依赖本机 HTTP/NDJSON 服务器与路由分发
│       ├── views.py / audits.py      # 方案视图、全局 Dashboard 统计与审计视图聚合
│       ├── jobs.py / conversations.py # 后台任务调度、友好错误映射与对话持久化
│       └── static/                   # Web 前端构建产物（由 web/ 编译输出）
├── web/                              # React 19 + Tailwind CSS v4 + assistant-ui 前端源码
│   ├── index.html                    # 入口 HTML、内联 SVG Favicon 与防闪烁主题初始化脚本
│   └── src/
│       ├── index.css                 # Atelier Blueprint / Obsidian Forge 双主题 Design Tokens
│       ├── App.tsx                   # 侧边栏导航、双主题容器与全局 ⌘K 命令面板接入
│       ├── lib/api.ts & route.ts     # 全量类型化 API 客户端、NDJSON 流读取器与 Hash 路由
│       ├── components/brand.tsx      # 原创 SVG BrandLogo 与 ThemeProvider / ThemeToggle
│       ├── components/command-palette.tsx # 全局 ⌘K 快捷搜索与命令面板
│       ├── components/common.tsx     # TopBar、Callout、Card、Chip、ShellContext
│       └── pages/
│           ├── home.tsx              # KPI 仪表盘、模板速启、搜索筛选、网格/列表、重命名与删除
│           ├── new-product.tsx       # 需求访谈页与 6 套场景模板选择器
│           ├── product.tsx           # 产品外壳、多格式导出、重命名/删除与对话/方案标签页
│           ├── product-plan.tsx      # 概览、17 组件、七层架构+Mermaid、工具筛选、提示词、审稿
│           ├── product-play.tsx      # 沙箱试玩与「这里不对」回流机制
│           ├── product-history.tsx   # 版本演进记录与历史 PRD 快照对比查看
│           ├── audits.tsx            # 外部项目代码检查列表、覆盖率仪表卡与差距报告
│           └── settings.tsx          # 9 家服务商可视化卡片网格配置页
├── desktop/                          # macOS 原生桌面客户端（Go + Lobe MyGo）
├── s01_agent_loop ~ s17_goal_loop/   # 17 项 Harness 核心机制最小可运行参考实现
├── plugins/agent-forge/              # Claude Code / AI 编程工具技能插件（agent-prd & agent-builder）
├── scaffold/                         # 独立 Agent 项目开发脚手架模板
├── evals/                            # 正向推导与反向审计评测基准集
├── tests/                            # 自动化单元、回归与 HTTP 端到端测试套件
├── tools/                            # 引导向导、技能打包、分发打包与环境检测脚本
└── docs/                             # 使用引导、架构示例、维护手册与双主题 SVG Logo
```

---

## 测试、评测与功能排期

### 自动化测试验证

```bash
# 运行全部后端单元、回归与 HTTP 集成测试
.venv/bin/python -m pytest -q

# 运行新增特性专项测试（模板、仪表盘、重命名/删除、多格式导出、扩展服务商、Mermaid）
.venv/bin/python -m pytest tests/test_agentforge_features.py -v

# 运行前端 TypeScript 类型检查、生产构建与 Oxlint 静态检查
cd web && npm run build && npm run lint
```

当前版本实测验证结果：
- 后端测试套件：**583 passed, 88 subtests passed**（0 failed，全离线可复现）。
- 前端构建与检查：**TypeScript 编译 0 errors，Oxlint 0 errors**，静态产物正常输出至 `blueprint/web/static/`。

### 评测集（Evals）

```bash
# 离线冒烟评测（不调模型）
.venv/bin/python -m blueprint eval

# 使用真实模型评测正向特征判断准确率（可指定重复次数测稳定性）
.venv/bin/python -m blueprint eval --real --repeat 3

# 使用真实模型评测反向代码审计准确度
.venv/bin/python -m blueprint eval --real-audit
```

### 功能排期

- **已完成（v1.0.0）**：双主题工作台、原创矢量 Logo、全局 KPI 仪表盘、6 套垂直场景模板、9 家模型服务商网格、七层架构可视化与 Mermaid 导出、单文件导出、产品重命名与安全删除、`⌘K` 命令面板、全量 17 组件参考实现、沙箱试玩、代码审计与完整交接包。
- **计划下一轮**：Mermaid 客户端实时矢量图渲染（免外部粘贴预览）、自定义用户模板导入/保存、两版 PRD 可视化 Diff 对比视图。
- **暂不覆盖**：公网多租户鉴权、云端团队协作同步与远程托管执行（当前定位为数据 100% 留存本机的个人/研发工作台）。

---

## 常见问题（FAQ）

<details>
<summary><b>1. 提示 Python 版本过低（例如 macOS 系统自带 Python 3.9）？</b></summary>

请使用 Python 3.10+（推荐 3.12）创建虚拟环境，例如 `/path/to/python3.12 -m venv .venv`，或直接双击 macOS 根目录的 `启动界面.command` 自动引导安装。
</details>

<details>
<summary><b>2. 为什么运行一次方案推导需要 2–5 分钟？中途失败会不会重复扣费？</b></summary>

完整推导包含 7 个阶段，且架构设计与独立审稿会进行多轮自检与批判复核。每个阶段的结果都会按输入哈希缓存在 `out/<产品名>/stages/` 下；若中途因网络波动或限流中断，点击「继续推导」或加 `--resume` 会直接跳过已完成阶段，不会重复扣费。
</details>

<details>
<summary><b>3. 为什么独立审稿经常显示「待完善 / 未通过」？</b></summary>

这是刻意设计的批判审稿机制：审稿阶段会主动挑出需求里尚未拍板的边界、异常降级与权限冲突。按审稿意见或「待确认问题」补全回答后重新推导，方案成熟度会显著提升。
</details>

<details>
<summary><b>4. 如何使用本地大模型（Ollama / vLLM）或第三方中转站？</b></summary>

在「模型设置」页面选择 **「OpenAI 格式的中转或其他服务」**，将接口地址填到 `/v1` 为止（如 `http://127.0.0.1:11434/v1` 或中转地址），填写对应模型名与 Key 即可测试连接并保存。
</details>

---

## 开源许可与致谢

本项目基于 **[MIT License](LICENSE)** 开源。

本项目是在开源项目 [`hubooooooo/agent-workshop`](https://github.com/hubooooooo/agent-workshop)（MIT 协议）基础上，进行深度视觉重构、架构能力扩展与工作台体验升级的定制衍生版本。原始版权声明与 MIT 许可条款完整保留于 [LICENSE](LICENSE)。
