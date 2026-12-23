import { CheckIcon, Code2Icon, CopyIcon, DownloadIcon, LayersIcon, ShieldAlertIcon, SparklesIcon, WrenchIcon } from "lucide-react"
import { useState, type ReactNode } from "react"
import { toast } from "sonner"

import { Card, Chip, DECISIONS } from "@/components/common"
import { Markdown } from "@/components/markdown"
import { Bullets } from "@/components/rich-text"
import { Button } from "@/components/ui/button"
import { exportUrl, handoffUrl, type Plan, type Question } from "@/lib/api"
import { cn } from "@/lib/utils"

function Section({ title, aside, children, className }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("mb-8 flex flex-col gap-3.5 last:mb-0", className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex min-w-0 items-center gap-2 text-base font-bold tracking-tight">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function ReviewChip({ review }: { review: Plan["review"] }) {
  const score = review.score != null ? ` · ${review.score} 分` : ""
  return review.ok ? <Chip tone="ok">审稿通过{score}</Chip> : <Chip tone="warn">待完善{score}</Chip>
}

function Ledger({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="-mx-4 overflow-x-auto sm:mx-0">
      <div className="overflow-hidden rounded-xl border bg-card">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              {head.map((h) => (
                <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b last:border-b-0 hover:bg-surface-subtle/60">
                {r.map((c, j) => (
                  <td key={j} className="px-4 py-3 align-top wrap-break-word">{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function QuestionText({ q }: { q: Question }) {
  const m = q.text.match(/^(.*)（关系到组件 (.+)）$/)
  return (
    <span title={q.original === q.text ? undefined : `原问题：${q.original}`}>
      {m ? m[1] : q.text}
      {m && (
        <span className="ms-1.5 inline-block rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-muted-foreground">
          {m[2]}
        </span>
      )}
    </span>
  )
}

/** 概览右栏：17 组件选型分布 + 彩色比例条 */
function ComponentSummary({ plan, onOpen }: { plan: Plan; onOpen: () => void }) {
  const total = Math.max(1, plan.components.length)
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold">组件选型分布</span>
        <Button variant="ghost" size="sm" onClick={onOpen}>详情 →</Button>
      </div>
      {/* 彩色分布条 */}
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
        {DECISIONS.map((d) => {
          const count = plan.components.filter((c) => c.decision === d.key).length
          if (!count) return null
          return (
            <div
              key={d.key}
              className={cn("h-full transition-all", d.bar)}
              style={{ width: `${(count / total) * 100}%` }}
              title={`${d.key}：${count} 个`}
            />
          )
        })}
      </div>
      <div className="mt-1 flex flex-col gap-2">
        {DECISIONS.map((d) => {
          const count = plan.components.filter((c) => c.decision === d.key).length
          return (
            <div key={d.key} className="flex items-center justify-between" title={d.hint}>
              <Chip tone={d.tone}>{d.key}</Chip>
              <span className="font-mono text-sm font-semibold">{count}</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

/** 概览右栏：交付与多格式导出 */
function Handoff({ plan, slug }: { plan: Plan; slug: string }) {
  const left = plan.questions.length
  const required = plan.components.filter((c) => c.decision === "必选").length
  return (
    <Card className="border-primary/25 bg-surface-subtle">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
        <SparklesIcon className="size-3.5" />
        交付与导出
      </div>
      <p className="text-[13px] leading-relaxed text-text-secondary">
        方案确认后，一键导出完整交接包（含参考组件代码、AI 编程提示词与 Mermaid 架构图）。
      </p>
      <ul className="space-y-1 text-xs text-muted-foreground">
        <li>• <code>交接说明.md</code> & <code>给AI编程工具的提示词.md</code></li>
        <li>• <code>PRD.md</code> · <code>方案.md</code> · <code>ARCHITECTURE.mmd</code></li>
        <li>• <code>参考组件/</code>（{required} 个第一版必选组件）</li>
      </ul>
      {left > 0 && (
        <p className="rounded-lg border border-ask/20 bg-ask-soft px-3 py-2 text-xs leading-relaxed text-ask">
          还有 {left} 个待确认问题。建议先对话答完再导出，也可以先带给开发者共同确认。
        </p>
      )}
      <Button className="w-full" nativeButton={false} render={<a href={handoffUrl(slug)} download />}>
        <DownloadIcon className="me-1.5 size-4" />
        导出完整交接包 (.zip)
      </Button>
      <div className="grid grid-cols-3 gap-1.5 pt-1">
        <Button variant="outline" size="sm" className="text-xs" nativeButton={false} render={<a href={exportUrl(slug, "markdown")} download />}>
          方案.md
        </Button>
        <Button variant="outline" size="sm" className="text-xs" nativeButton={false} render={<a href={exportUrl(slug, "mermaid")} download />}>
          架构.mmd
        </Button>
        <Button variant="outline" size="sm" className="text-xs" nativeButton={false} render={<a href={exportUrl(slug, "json")} download />}>
          plan.json
        </Button>
      </div>
    </Card>
  )
}

const SHOW_FIRST = 8

function QuestionList({ questions }: { questions: Question[] }) {
  const [all, setAll] = useState(false)
  const shown = all ? questions : questions.slice(0, SHOW_FIRST)
  const key = questions.filter((q) => q.priority === 1).length
  return (
    <div className="flex flex-col gap-3">
      {key > 0 && (
        <p className="text-[13px] text-muted-foreground">
          其中 <strong className="text-foreground">{key}</strong> 个关键问题排在最前：未确认前不建议进入开发或会影响整体选型。
        </p>
      )}
      <ol className="overflow-hidden rounded-xl border bg-card">
        {shown.map((q, i) => (
          <li key={i} className="flex gap-3 border-t px-4 py-3 first:border-t-0">
            <span className="w-[24px] shrink-0 pt-0.5 font-mono text-xs font-semibold text-primary">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 leading-relaxed">
              {q.priority === 1 && <Chip tone="warn" className="me-2 align-[1px]">关键</Chip>}
              <QuestionText q={q} />
            </span>
          </li>
        ))}
      </ol>
      {questions.length > SHOW_FIRST && (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setAll(!all)}>
          {all ? "收起列表" : `展开其余 ${questions.length - SHOW_FIRST} 个问题`}
        </Button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------

export function OverviewTab({
  plan,
  slug,
  onAnswer,
  onComponents,
}: {
  plan: Plan
  slug: string
  onAnswer: () => void
  onComponents: () => void
}) {
  const score = plan.review.score ?? null
  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_286px]">
      <div className="min-w-0">
        {/* 产品定位 Hero 摘要 */}
        <div className="bg-blueprint-grid mb-7 rounded-2xl border bg-surface-subtle p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">产品定位</span>
            <ReviewChip review={plan.review} />
          </div>
          <p className="text-[16px] font-medium leading-[1.7] text-foreground">{plan.one_liner || plan.title}</p>
          {score != null && (
            <div className="mt-4 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full transition-all", score >= 80 ? "bg-ok" : score >= 60 ? "bg-warn" : "bg-bad")}
                  style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                />
              </div>
              <span className="font-mono text-xs text-muted-foreground">独立审稿分 {score} / 100</span>
            </div>
          )}
        </div>

        <Section
          title={`待确认问题（${plan.questions.length}）`}
          aside={plan.questions.length ? <Button size="sm" onClick={onAnswer}>进入对话回答 →</Button> : null}
        >
          {plan.questions.length ? (
            <>
              <p className="text-[13px] text-muted-foreground">
                答不上来的地方就是潜在风险。点「进入对话回答」逐题过关，拿不准可让 AI 给出备选方向；答完自动重新推导。
              </p>
              <QuestionList questions={plan.questions} />
            </>
          ) : (
            <Card className="border-ok/30 bg-ok-soft/40">
              <p className="text-sm text-ok font-medium">所有待确认问题已清空，可以直接进入试玩验证或导出交接包。</p>
            </Card>
          )}
          {plan.dev_items.length > 0 && (
            <details className="rounded-xl border bg-card px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium">
                交给开发者的技术备注 <span className="ms-1 font-mono text-xs text-muted-foreground">{plan.dev_items.length}</span>
                <span className="ms-2 text-xs font-normal text-muted-foreground">· 自动随交接包提供</span>
              </summary>
              <ol className="mt-3 space-y-2 text-[13px] text-text-secondary">
                {plan.dev_items.map((q, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                    <span title={q.original}>{q.text}</span>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </Section>

        <Section title="需求拆解">
          <Ledger
            head={["维度", "结论", "状态"]}
            rows={plan.facts.map((f) => [
              <span className="font-semibold whitespace-nowrap">{f.label}</span>,
              f.value || <span className="text-muted-foreground">（待补充）</span>,
              <Chip tone={f.status === "明确" ? "ok" : "ask"}>{f.status}</Chip>,
            ])}
          />
        </Section>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
        <ComponentSummary plan={plan} onOpen={onComponents} />
        <Handoff plan={plan} slug={slug} />
      </aside>
    </div>
  )
}

export function ComponentsTab({ plan }: { plan: Plan }) {
  return (
    <div>
      <p className="mb-7 text-[13px] leading-relaxed text-muted-foreground">
        引擎内置 17 个 Harness 核心组件。选型由确定性规则引擎决定：模型仅判断需求特征，相同特征永远得出一致的选型结果，恪守「最小必要」原则。
      </p>
      {DECISIONS.map((d) => {
        const items = plan.components.filter((c) => c.decision === d.key)
        if (!items.length) return null
        return (
          <Section
            key={d.key}
            title={
              <>
                <Chip tone={d.tone}>{d.key}</Chip>
                <span className="font-mono text-[13px] font-normal text-muted-foreground">{items.length}</span>
              </>
            }
            aside={<span className="text-xs text-muted-foreground">{d.hint}</span>}
          >
            <div className="flex flex-col gap-2.5">
              {items.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-start gap-x-4 gap-y-1.5 rounded-xl border bg-card px-4 py-3 sm:flex-nowrap"
                >
                  <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-primary">
                    {c.id}
                  </span>
                  <div className="flex w-[156px] shrink-0 flex-col gap-0.5">
                    <span className={cn("font-semibold", d.tone === "muted" && "text-muted-foreground")}>{c.name}</span>
                    <span className="text-xs text-muted-foreground">{c.domain}</span>
                  </div>
                  <p className="min-w-0 flex-1 basis-full text-[13px] leading-relaxed text-text-secondary wrap-anywhere sm:basis-0">
                    {c.reason}
                  </p>
                </div>
              ))}
            </div>
          </Section>
        )
      })}
    </div>
  )
}

const PERMISSION = { allow: ["直接执行", "ok"], ask: ["需人确认", "warn"], deny: ["禁止", "bad"] } as const
const LAYER_ACCENTS = [
  "border-s-blue-500",
  "border-s-indigo-500",
  "border-s-violet-500",
  "border-s-purple-500",
  "border-s-emerald-500",
  "border-s-amber-500",
  "border-s-slate-500",
]

export function ArchitectureTab({ plan, slug }: { plan: Plan; slug: string }) {
  const [permFilter, setPermFilter] = useState<"all" | "allow" | "ask" | "deny">("all")
  const [copiedMermaid, setCopiedMermaid] = useState(false)

  const filteredTools = plan.tool_list.filter((t) => permFilter === "all" || t.permission === permFilter)

  const copyMermaid = async () => {
    if (!plan.mermaid) return
    try {
      await navigator.clipboard.writeText(plan.mermaid)
      setCopiedMermaid(true)
      toast.success("已复制 Mermaid 架构图源码")
      setTimeout(() => setCopiedMermaid(false), 1800)
    } catch {
      toast.error("复制失败，请手动选中复制")
    }
  }

  return (
    <div>
      <Section
        title={
          <>
            <LayersIcon className="size-4 text-primary" />
            七层架构蓝图
          </>
        }
        aside={
          plan.mermaid ? (
            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="sm" onClick={copyMermaid}>
                {copiedMermaid ? <CheckIcon className="me-1 size-3.5 text-ok" /> : <CopyIcon className="me-1 size-3.5" />}
                复制 Mermaid
              </Button>
              <Button variant="outline" size="sm" nativeButton={false} render={<a href={exportUrl(slug, "mermaid")} download />}>
                <DownloadIcon className="me-1 size-3.5" />
                .mmd
              </Button>
            </div>
          ) : null
        }
      >
        <div className="flex flex-col gap-2">
          {plan.layers.map((l, idx) => (
            <div
              key={l.num}
              className={cn(
                "flex flex-col gap-x-4 gap-y-1 rounded-xl border border-s-4 bg-card px-4 py-3 sm:flex-row",
                LAYER_ACCENTS[idx % LAYER_ACCENTS.length],
                l.num === "③" && "bg-surface-subtle shadow-xs",
              )}
            >
              <div className="flex w-[220px] shrink-0 flex-col gap-0.5">
                <span className="font-semibold">{l.num} {l.name}</span>
                {l.question && <span className="text-xs text-muted-foreground">{l.question}</span>}
              </div>
              <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-text-secondary wrap-anywhere">{l.detail}</p>
            </div>
          ))}
        </div>

        {plan.mermaid && (
          <details className="rounded-xl border bg-card px-4 py-3">
            <summary className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
              <Code2Icon className="size-3.5" />
              查看 Mermaid 拓扑源码（可直接粘贴到 Notion / 飞书 / Mermaid Live 渲染）
            </summary>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-muted p-3.5 font-mono text-xs leading-relaxed text-text-secondary">
              {plan.mermaid}
            </pre>
          </details>
        )}
      </Section>

      <Section
        title={
          <>
            <WrenchIcon className="size-4 text-primary" />
            工具清单
            <span className="font-mono text-xs font-normal text-muted-foreground">{plan.tool_list.length}</span>
          </>
        }
        aside={
          plan.tool_list.length > 0 ? (
            <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
              {(
                [
                  ["all", "全部"],
                  ["allow", "直接执行"],
                  ["ask", "需人确认"],
                  ["deny", "禁止"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPermFilter(k)}
                  className={cn(
                    "h-6 rounded-md px-2 text-xs transition-colors",
                    permFilter === k ? "bg-background font-medium text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null
        }
      >
        {filteredTools.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredTools.map((t) => {
              const [label, tone] = PERMISSION[t.permission] ?? [t.permission, "muted"]
              return (
                <Card key={t.name} className="gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="rounded bg-secondary px-2 py-0.5 font-mono text-[13px] font-semibold text-primary wrap-anywhere">
                      {t.name}
                    </code>
                    <Chip tone={tone}>{label}</Chip>
                    {t.layer && <span className="ms-auto text-xs text-muted-foreground">第 {t.layer} 层</span>}
                  </div>
                  {(
                    [
                      ["输入", t.input],
                      ["输出", t.output],
                      ["副作用", t.side_effect],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k} className="flex gap-2.5">
                      <span className="w-11 shrink-0 text-xs leading-5 text-muted-foreground">{k}</span>
                      <span className="min-w-0 flex-1 text-[13px] text-text-secondary wrap-anywhere">{v || "—"}</span>
                    </div>
                  ))}
                </Card>
              )
            })}
          </div>
        ) : (
          <p className="text-[13px] text-muted-foreground">
            {plan.tool_list.length ? "当前权限筛选下没有工具" : "（没有生成工具清单）"}
          </p>
        )}
      </Section>

      <Section title="Harness 五要素">
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="divide-y">
            {plan.elements.map((e) => (
              <div key={e.label} className="flex flex-col gap-x-4 gap-y-1.5 px-4 py-3.5 sm:flex-row">
                <span className="w-[96px] shrink-0 font-semibold">{e.label}</span>
                <div className="min-w-0 flex-1">
                  {e.items.length ? <Bullets items={e.items} /> : <span className="text-[13px] text-muted-foreground">（待补充）</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </div>
  )
}

function Rows({ children }: { children: ReactNode }) {
  return <div className="flex flex-col divide-y rounded-xl border bg-card px-4 [&>*]:py-3">{children}</div>
}

function BulletsOrEmpty({ items }: { items?: string[] }) {
  return items?.length ? <Bullets items={items} /> : <span className="text-[13px] text-muted-foreground">（空）</span>
}

function MarkdownOrEmpty({ text }: { text?: string }) {
  return text?.trim() ? <Markdown text={text} /> : <span className="text-[13px] text-muted-foreground">（空）</span>
}

export function PromptTab({ plan }: { plan: Plan }) {
  const obs = plan.observability
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plan.system_prompt)
      setCopied(true)
      toast.success("已复制系统提示词")
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error("复制失败，请手动选中复制")
    }
  }
  return (
    <div>
      <Section
        title="系统提示词草案"
        aside={
          plan.system_prompt ? (
            <Button variant="outline" size="sm" onClick={copy}>
              {copied ? <CheckIcon className="me-1 size-3.5 text-ok" /> : <CopyIcon className="me-1 size-3.5" />}
              {copied ? "已复制" : "复制提示词"}
            </Button>
          ) : null
        }
      >
        <pre className="rounded-xl border bg-slate-950 px-4 py-4 font-mono text-[13px] leading-[1.65] whitespace-pre-wrap text-slate-100 shadow-inner">
          {plan.system_prompt || "（空）"}
        </pre>
      </Section>
      <Section title="上下文与记忆策略">
        <Card>
          <MarkdownOrEmpty text={plan.context_memory_strategy} />
        </Card>
      </Section>
      <Section title="安全边界与降级策略">
        <Card>
          <BulletsOrEmpty items={plan.security_and_degradation} />
        </Card>
      </Section>
      <Section title="可观测性">
        <Rows>
          {(
            [
              ["日志", <BulletsOrEmpty items={obs.logs} />],
              ["指标", <BulletsOrEmpty items={obs.metrics} />],
              ["轨迹", <MarkdownOrEmpty text={obs.trajectory} />],
            ] as const
          ).map(([label, body]) => (
            <div key={label} className="flex gap-3">
              <span className="w-11 shrink-0 font-semibold">{label}</span>
              <div className="min-w-0 flex-1">{body}</div>
            </div>
          ))}
        </Rows>
      </Section>
      <Section title="技术栈与部署形态">
        <Card>
          <MarkdownOrEmpty text={plan.tech_stack_and_deployment} />
        </Card>
      </Section>
      {(plan.testing ?? []).length > 0 && (
        <Section title="测试与验收设计">
          <Card>
            <Bullets items={plan.testing} />
          </Card>
        </Section>
      )}
    </div>
  )
}

const SEVERITY = { high: ["严重", "bad"], medium: ["中等", "warn"], low: ["轻微", "muted"] } as const

export function ReviewTab({ plan }: { plan: Plan }) {
  const r = plan.review
  return (
    <div>
      <Section
        title={
          <>
            <ShieldAlertIcon className="size-4 text-primary" />
            独立审稿结论
            <ReviewChip review={r} />
          </>
        }
      >
        <Card>
          {r.summary && <p className="leading-[1.7]">{r.summary}</p>}
          <p className="text-[13px] text-muted-foreground">
            独立审稿刻意采用批判视角来暴露隐藏矛盾与边界遗漏；即便未通过，这些意见也是下一轮迭代最具价值的检查清单。
          </p>
        </Card>
      </Section>
      {r.issues?.length ? (
        <Section title="审稿意见" aside={<span className="font-mono text-[13px] text-muted-foreground">{r.issues.length} 条</span>}>
          <Rows>
            {r.issues.map((i, n) => {
              const [label, tone] = SEVERITY[i.severity ?? "low"] ?? ["意见", "muted"]
              return (
                <div key={n} className="flex gap-3">
                  <div className="w-14 shrink-0"><Chip tone={tone}>{label}</Chip></div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-semibold wrap-anywhere">{i.section}</span>
                    <span className="text-[13px] leading-[1.65] text-text-secondary wrap-anywhere">{i.problem}</span>
                  </div>
                </div>
              )
            })}
          </Rows>
        </Section>
      ) : null}
    </div>
  )
}
