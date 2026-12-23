// 与 blueprint/web/server.py、blueprint/web/views.py 的返回结构一一对应。

export type Provider = {
  key: string
  name: string
  model: string
  key_page: string
  /** 接口格式：anthropic 或 openai */
  format: string
  /** 接口地址由用户自己填 */
  custom_base: boolean
  /** 渠道标签：推荐 · 国内直连 / 多模型聚合 等 */
  badge?: string
}

export type Settings = {
  mock: boolean
  configured: boolean
  provider: string
  model: string
  base_url: string
  key_masked: string
  providers: Provider[]
}

export type DashboardStats = {
  product_count: number
  planned_count: number
  review_passed_count: number
  avg_review_score: number | null
  total_unknowns: number
  audit_count: number
  avg_audit_completion: number | null
  total_calls: number
  total_tokens: number
}

export type ProductTemplate = {
  id: string
  name: string
  category: string
  tagline: string
  tags: string[]
  idea: string
}

export type ProductSummary = {
  slug: string
  name: string
  version: number
  has_plan: boolean
  unknowns: number
  review_ok: boolean
  review_score?: number | null
  required_components?: number
  one_liner?: string
  pending_versions: string[]
  updated: number
}

export type Job = {
  id: string
  kind: string
  slug: string
  status: "running" | "done" | "failed"
  logs: string[]
  log_count: number
  error: string
  started: number
  finished: number | null
  result?: RevisionResult | null
}

export type AuditSummary = {
  slug: string
  name: string
  title: string
  root: string
  finished: boolean
  completion: number | null
  verdict: string
  missing: number
  weak: number
  mode: string
  updated: number
}

export type AuditDetail = AuditSummary & {
  path: string
  report: string
  suggested_prd: string
  mode_note: string
  features_from: string
  files_seen: number
  calls: number
  job: Job | null
}

export type AuditMode = "recheck" | "rejudge" | "resume"

export type ComponentChange = { id: string; name: string; before: string; after: string }
export type RevisionResult = { old_version: number; new_version: number; diff: ComponentChange[] }

export type HistoryEntry = { date: string; version: number | null; title: string; lines: string[] }
export type History = {
  current: number
  versions: { version: number; date: string; change: string; source: string }[]
  log: HistoryEntry[]
  snapshots: number[]
}

export type Decision = "必选" | "二期" | "待确认" | "放弃"

export type Component = {
  id: string
  name: string
  decision: Decision
  reason: string
  feature: string
  domain: string
  one_liner: string
  when: string
}

export type Tool = {
  name: string
  input: string
  output: string
  side_effect: string
  permission: "allow" | "ask" | "deny"
  layer: string
}

export type Question = { text: string; original: string; component?: string; priority?: number; merged?: string[] }

export type Plan = {
  title: string
  one_liner: string
  runner: string
  model?: string
  unknowns: string[]
  questions: Question[]
  dev_items: Question[]
  facts: { key: string; label: string; value: string; status: string }[]
  elements: { key: string; label: string; items: string[] }[]
  components: Component[]
  layers: { num: string; name: string; question: string; detail: string }[]
  mermaid?: string
  tool_list: Tool[]
  system_prompt: string
  context_memory_strategy: string
  security_and_degradation: string[]
  observability: { logs?: string[]; metrics?: string[]; trajectory?: string }
  tech_stack_and_deployment: string
  testing: string[]
  review: {
    ok?: boolean
    score?: number
    summary?: string
    issues?: { section?: string; problem?: string; severity?: "high" | "medium" | "low" }[]
  }
  design_attempts: number
  budget: { calls?: number; input_tokens?: number; output_tokens?: number; cache_read_tokens?: number }
}

export type Usage = { calls: number; input_tokens: number; output_tokens: number; cache_read_tokens?: number }

export type ProductDetail = ProductSummary & {
  path: string
  plan: Plan | null
  job: Job | null
  answer_intro: string
  usage: { total: Usage; plan: Usage; chat: Usage }
}

export type PlayIntro = { role: string; scenarios: string[]; text: string; fingerprint: string }

export type PlayStep =
  | { kind: "tool"; tool: string; input?: string; result?: string; wire: string }
  | { kind: "ask_owner"; who?: string; action?: string; wire: string }
  | { kind: "blocked"; rule?: string; wire: string }

export class ApiError extends Error {}

async function request<T>(path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, body === undefined ? {} : {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError("连不上引擎。启动界面的那个终端窗口是不是被关掉了？重新双击启动文件即可。")
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.error || `请求失败（${res.status}）`)
  return data as T
}

const enc = encodeURIComponent

export const api = {
  settings: () => request<Settings>("/api/settings"),
  saveSettings: (body: { provider: string; api_key: string; model: string; base_url?: string }) =>
    request<{ ok: boolean; message: string }>("/api/settings", body),
  dashboard: () => request<DashboardStats>("/api/dashboard"),
  templates: () => request<{ templates: ProductTemplate[] }>("/api/templates"),
  products: () => request<{ products: ProductSummary[] }>("/api/products"),
  product: (slug: string) => request<ProductDetail>(`/api/products/${enc(slug)}`),
  createProduct: (name: string, idea: string) =>
    request<{ slug: string; job: Job }>("/api/products", { name, idea }),
  renameProduct: (slug: string, name: string) =>
    request<{ slug: string; name: string }>(`/api/products/${enc(slug)}/rename`, { name }),
  deleteProduct: (slug: string) =>
    request<{ ok: boolean; slug: string }>(`/api/products/${enc(slug)}/delete`, {}),
  startPlan: (slug: string) => request<{ job: Job }>(`/api/products/${enc(slug)}/plan`, {}),
  startRevise: (slug: string, title: string, requirement: string) =>
    request<{ job: Job }>(`/api/products/${enc(slug)}/revise`, { title, requirement }),
  history: (slug: string) => request<History>(`/api/products/${enc(slug)}/history`),
  prd: (slug: string, version?: number) =>
    request<{ version: number; text: string; current: boolean }>(
      `/api/products/${enc(slug)}/prd${version ? `?v=${version}` : ""}`,
    ),
  saveAnswers: (slug: string, answers: { question: string; answer: string }[]) =>
    request<{ job: Job }>(`/api/products/${enc(slug)}/answers`, { answers }),
  playIntro: (slug: string) => request<PlayIntro>(`/api/products/${enc(slug)}/play-intro`, {}),
  reveal: (slug: string) => request<{ ok: boolean }>(`/api/products/${enc(slug)}/reveal`, {}),
  job: (id: string) => request<Job>(`/api/jobs/${enc(id)}`),
  audits: () => request<{ audits: AuditSummary[] }>("/api/audits"),
  audit: (slug: string) => request<AuditDetail>(`/api/audits/${enc(slug)}`),
  pickFolder: () => request<{ path: string }>("/api/audits/pick-folder", {}),
  createAudit: (path: string) => request<{ slug: string; job: Job }>("/api/audits", { path }),
  rerunAudit: (slug: string, mode: AuditMode) => request<{ job: Job }>(`/api/audits/${enc(slug)}/run`, { mode }),
  revealAudit: (slug: string) => request<{ ok: boolean }>(`/api/audits/${enc(slug)}/reveal`, {}),
  conversations: (slug: string) => request<Conversations>(`/api/products/${enc(slug)}/conversations`),
  saveConversation: (slug: string, kind: ConversationKind, session: WireSession | null) =>
    request<{ ok: boolean }>(`/api/products/${enc(slug)}/conversations/${kind}`, { session }),
  saveNotes: (slug: string, notes: WireNote[]) =>
    request<{ ok: boolean }>(`/api/products/${enc(slug)}/conversations/notes`, { notes }),
}

export type ConversationKind = "answers" | "revise" | "play"

export type WirePart =
  | { type: "text"; text: string }
  | { type: "data"; name: string; data?: Record<string, unknown> }
  | { type: "tool"; name: string; args?: Record<string, unknown>; result?: unknown }

export type WireMessage = { id: string; role: "user" | "assistant"; parts: WirePart[] }
export type CardEdit = { answers?: { question: string; answer: string }[]; title?: string; requirement?: string }
export type WireSession = { messages: WireMessage[]; chips?: string[]; card?: CardEdit }
export type WireNote = { id: string; said: string; reply: string; comment: string }

export type Conversations = {
  notes: WireNote[]
  answers: WireSession | null
  revise: WireSession | null
  play: WireSession | null
}

export const handoffUrl = (slug: string) => `/api/products/${enc(slug)}/handoff`
export const exportUrl = (slug: string, format: "markdown" | "json" | "mermaid") =>
  `/api/products/${enc(slug)}/export?format=${format}`

export const chatEndpoints = {
  intake: "/api/chat/intake",
  answers: (slug: string) => `/api/products/${enc(slug)}/chat`,
  revise: (slug: string) => `/api/products/${enc(slug)}/revise-chat`,
  play: (slug: string) => `/api/products/${enc(slug)}/play`,
}

export type ChatEvent =
  | { type: "text"; delta: string }
  | { type: "tool"; name: string; args: Record<string, unknown> }
  | { type: "data"; name: string; data: Record<string, unknown> }
  | { type: "suggestions"; items: string[] }
  | { type: "error"; message: string }
  | { type: "done" }

export async function* streamChat(
  endpoint: string,
  messages: { role: string; text: string }[],
  signal: AbortSignal,
): AsyncGenerator<ChatEvent> {
  let res: Response
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      signal,
    })
  } catch (err) {
    if (signal.aborted) throw err
    throw new ApiError("连不上引擎。启动界面的那个终端窗口是不是被关掉了？")
  }
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}))
    throw new ApiError(data.error || `请求失败（${res.status}）`)
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ""
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += value
    let nl: number
    while ((nl = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, nl).trim()
      buffer = buffer.slice(nl + 1)
      if (line) yield JSON.parse(line) as ChatEvent
    }
  }
}
