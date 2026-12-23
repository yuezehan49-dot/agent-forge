import { useAui } from "@assistant-ui/react"
import { DownloadIcon, FolderOpenIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { toast } from "sonner"

import { ChatPane } from "@/components/chat/chat-pane"
import { ChatProvider } from "@/components/chat/chat-runtime"
import { fingerprint } from "@/components/chat/chat-storage"
import { answersToolkit, reviseToolkit } from "@/components/chat/tool-cards"
import { Callout, ModeCallouts, Screen, ScrollBody, TopBar, useSettings, useShell } from "@/components/common"
import { JobProgress, useJob } from "@/components/job-progress"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { api, chatEndpoints, exportUrl, handoffUrl, type Job, type ProductDetail, type Usage } from "@/lib/api"
import { productHref } from "@/lib/route"
import { cn } from "@/lib/utils"
import { HistoryTab } from "@/pages/product-history"
import { PlayTab, reviseSeedKey } from "@/pages/product-play"
import { ArchitectureTab, ComponentsTab, OverviewTab, PromptTab, ReviewTab } from "@/pages/product-plan"

export function ProductPage({ slug, tab }: { slug: string; tab: string }) {
  const { reloadProducts, reloadDashboard } = useShell()
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    try {
      setProduct(await api.product(slug))
      setError("")
    } catch (err) {
      setError((err as Error).message)
    }
    reloadProducts()
    reloadDashboard()
  }, [slug, reloadProducts, reloadDashboard])

  useEffect(() => {
    setProduct(null)
    load()
  }, [load])

  if (error) {
    return (
      <Screen>
        <TopBar title={slug} />
        <div className="mx-auto mt-10 max-w-xl px-4 text-sm text-bad">{error}</div>
      </Screen>
    )
  }
  if (!product) return <Screen><TopBar title={slug} /></Screen>
  return <ProductView product={product} tab={tab} reload={load} />
}

function ProductView({ product, tab, reload }: { product: ProductDetail; tab: string; reload: () => Promise<void> }) {
  const { settings } = useSettings()
  const { reloadProducts, reloadDashboard } = useShell()
  const [renameOpen, setRenameOpen] = useState(false)
  const [renameVal, setRenameVal] = useState(product.name)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [mutating, setMutating] = useState(false)

  const onFinish = useCallback(
    (job: Job) => {
      if (job.status === "done" && job.kind === "revise" && job.result) {
        const n = job.result.diff.length
        toast.success(`已升到 V${job.result.new_version}，${n ? `组件选型变了 ${n} 处` : "组件选型没有变化"}`)
        location.hash = productHref(product.slug, "history")
      } else if (job.status === "done") {
        toast.success("方案已更新")
      }
      reload()
    },
    [reload, product.slug],
  )
  const job = useJob(product.job, onFinish)
  const plan = product.plan
  const running = job?.status === "running"

  const startPlan = async () => {
    try {
      await api.startPlan(product.slug)
      await reload()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  const doRename = async () => {
    if (!renameVal.trim()) return
    setMutating(true)
    try {
      await api.renameProduct(product.slug, renameVal.trim())
      toast.success("产品名已更新")
      setRenameOpen(false)
      await reload()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setMutating(false)
    }
  }

  const doDelete = async () => {
    setMutating(true)
    try {
      await api.deleteProduct(product.slug)
      toast.success(`已删除「${product.name}」`)
      setDeleteOpen(false)
      await Promise.all([reloadProducts(), reloadDashboard()])
      location.hash = "#/"
    } catch (err) {
      toast.error((err as Error).message)
      setMutating(false)
    }
  }

  const bar = (
    <TopBar
      title={
        <>
          <span className="truncate">{product.name}</span>
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-xs font-semibold text-primary">
            V{product.version}
          </span>
        </>
      }
      actions={
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={running}
            onClick={() => { setRenameVal(product.name); setRenameOpen(true) }}
            title="重命名产品"
            aria-label="重命名产品"
          >
            <PencilIcon className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={running}
            onClick={() => setDeleteOpen(true)}
            title="删除产品"
            aria-label="删除产品"
            className="text-muted-foreground hover:text-bad"
          >
            <Trash2Icon className="size-3.5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:inline-flex"
            onClick={() => api.reveal(product.slug).catch((e: Error) => toast.error(e.message))}
            title={product.path}
          >
            <FolderOpenIcon className="me-1.5 size-3.5" />
            打开目录
          </Button>
          {plan && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="hidden lg:inline-flex"
                nativeButton={false}
                render={<a href={exportUrl(product.slug, "markdown")} download />}
                title="单独下载 方案.md"
              >
                方案.md
              </Button>
              <Button size="sm" nativeButton={false} render={<a href={handoffUrl(product.slug)} download />}>
                <DownloadIcon className="me-1.5 size-3.5" />
                导出交接包
              </Button>
            </>
          )}
        </>
      }
    />
  )

  const progress = job && job.status !== "done" ? <JobProgress job={job} onResume={startPlan} /> : null

  const modals = (
    <>
      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>重命名产品</DialogTitle>
            <DialogDescription>将同步更新 PRD.md 中的产品名称，目录 slug 保持不变。</DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            value={renameVal}
            onChange={(e) => setRenameVal(e.target.value)}
            maxLength={60}
            onKeyDown={(e) => e.key === "Enter" && doRename()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameOpen(false)}>取消</Button>
            <Button onClick={doRename} disabled={mutating || !renameVal.trim()}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>删除「{product.name}」？</DialogTitle>
            <DialogDescription>
              将永久删除本地工作区 <code>out/{product.slug}</code> 下的所有文件与历史记录，不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>取消</Button>
            <Button variant="destructive" onClick={doDelete} disabled={mutating}>确认删除</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )

  if (!plan) {
    return (
      <Screen>
        {bar}
        <ScrollBody>
          <ModeCallouts />
          {progress}
          {!job && (
            <Callout
              title="还没有方案"
              action={<Button size="sm" onClick={startPlan} disabled={!settings.configured}>开始推导方案</Button>}
            >
              上次推导可能被中断了。重新推导时，已完成的阶段会直接复用缓存，不重复计费。
            </Callout>
          )}
        </ScrollBody>
        {modals}
      </Screen>
    )
  }

  return (
    <Screen>
      {bar}
      <PlanTabs product={product} tab={tab} reload={reload} running={running} progress={progress} />
      {modals}
    </Screen>
  )
}

const NAV: { group?: string; items: [string, string][] }[] = [
  { items: [["overview", "方案概览"]] },
  { group: "交互迭代", items: [["answers", "回答问题"], ["play", "沙箱试玩"], ["revise", "加新需求"]] },
  { group: "架构方案", items: [["components", "组件选型"], ["architecture", "架构与工具"], ["prompt", "提示词与策略"], ["review", "独立审稿"]] },
  { group: "演进记录", items: [["history", "版本历史"]] },
]
const TABS = NAV.flatMap((g) => g.items)
const CHAT_TABS = new Set(["answers", "play", "revise"])

function PlanTabs({
  product,
  tab,
  reload,
  running,
  progress,
}: {
  product: ProductDetail
  tab: string
  reload: () => Promise<void>
  running: boolean
  progress: ReactNode
}) {
  const plan = product.plan!
  const active = TABS.some(([k]) => k === tab) ? tab : "overview"
  const go = (key: string) => {
    location.hash = productHref(product.slug, key)
  }
  const counts: Record<string, number> = {
    answers: plan.unknowns.length,
    architecture: plan.tool_list.length,
    review: plan.review.issues?.length ?? 0,
  }
  const count = (key: string) =>
    counts[key] ? (
      <span className="ms-auto rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
        {counts[key]}
      </span>
    ) : null

  let body: ReactNode
  if (active === "answers") body = <AnswersTab product={product} reload={reload} running={running} />
  else if (active === "play") body = <PlayTab product={product} />
  else if (active === "revise") body = <RevisionTab product={product} reload={reload} running={running} />
  else {
    body = (
      <ScrollBody className={active === "overview" ? "max-w-[1120px]" : "max-w-[880px]"}>
        <ModeCallouts />
        {progress && <div className="mb-6">{progress}</div>}
        {running && <Callout tone="info" title="下面展示的仍是上一版方案">新方案推导完成后会自动刷新。</Callout>}
        {active === "overview" && <OverviewTab plan={plan} slug={product.slug} onAnswer={() => go("answers")} onComponents={() => go("components")} />}
        {active === "components" && <ComponentsTab plan={plan} />}
        {active === "architecture" && <ArchitectureTab plan={plan} slug={product.slug} />}
        {active === "prompt" && <PromptTab plan={plan} />}
        {active === "review" && <ReviewTab plan={plan} />}
        {active === "history" && (
          <HistoryTab
            slug={product.slug}
            names={Object.fromEntries(plan.components.map((c) => [c.id, c.name]))}
            refreshKey={`${product.version}:${product.updated}`}
          />
        )}
        <UsageFooter product={product} className="mt-10 text-center lg:hidden" />
      </ScrollBody>
    )
  }

  return (
    <div className="flex min-h-0 flex-1">
      <nav className="hidden w-[196px] shrink-0 flex-col border-e bg-surface-subtle/50 px-2.5 py-3.5 lg:flex">
        <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
          {NAV.map((g, i) => (
            <div key={i} className="flex flex-col gap-0.5">
              {g.group && (
                <div className="px-2.5 pt-3.5 pb-1 font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                  {g.group}
                </div>
              )}
              {g.items.map(([key, label]) => (
                <a
                  key={key}
                  href={productHref(product.slug, key)}
                  className={cn(
                    "flex h-8.5 items-center rounded-lg px-2.5 text-sm text-text-secondary transition-colors hover:bg-muted hover:text-foreground",
                    active === key && "bg-secondary font-semibold text-primary hover:bg-secondary",
                  )}
                >
                  {label}
                  {count(key)}
                </a>
              ))}
            </div>
          ))}
        </div>
        <UsageFooter product={product} stacked className="border-t px-2.5 pt-3 pb-1" />
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="shrink-0 overflow-x-auto border-b px-2 lg:hidden">
          <Tabs value={active} onValueChange={(v) => go(String(v))}>
            <TabsList variant="line" className="h-10">
              {TABS.map(([key, label]) => (
                <TabsTrigger key={key} value={key} className="px-2.5">
                  {label}
                  {counts[key] ? <span className="ms-1 font-mono text-xs text-muted-foreground">{counts[key]}</span> : null}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        {running && CHAT_TABS.has(active) && (
          <div className="shrink-0 border-b bg-ask-soft px-5 py-2 text-xs text-ask">
            正在推导新方案，进度可在
            <a href={productHref(product.slug)} className="mx-1 font-medium underline">方案概览</a>
            实时查看。
          </div>
        )}
        {body}
      </div>
    </div>
  )
}

function UsageFooter({ product, stacked = false, className }: { product: ProductDetail; stacked?: boolean; className?: string }) {
  const plan = product.plan!
  const { total, chat } = product.usage
  const n = (x: number) => x.toLocaleString("zh-CN")
  const { budget } = plan
  const [label, u]: [string, Usage] = total.calls
    ? ["累计", total]
    : [
        "最近推导",
        {
          calls: budget.calls ?? 0,
          input_tokens: budget.input_tokens ?? 0,
          output_tokens: budget.output_tokens ?? 0,
          cache_read_tokens: budget.cache_read_tokens ?? 0,
        },
      ]
  if (!u.calls) return null
  const tokens = stacked
    ? [`输入 ${n(u.input_tokens)}`, `输出 ${n(u.output_tokens)}`]
    : [`输入 ${n(u.input_tokens)} / 输出 ${n(u.output_tokens)} tokens`]
  if (u.cache_read_tokens) tokens.push(`缓存命中 ${n(u.cache_read_tokens)}`)
  const parts = [
    plan.runner === "mock" ? "离线演示" : plan.model ? `${plan.model}` : "真实模型",
    `${label} ${u.calls} 次`,
    ...tokens,
    `设计稿 ${plan.design_attempts} 版`,
  ]
  return (
    <div
      className={cn("font-mono text-[11px] leading-[1.65] text-muted-foreground", className)}
      title={total.calls ? `其中对话 ${chat.calls} 次` : undefined}
    >
      {stacked ? parts.map((t) => <div key={t} className="truncate">{t}</div>) : parts.join(" · ")}
    </div>
  )
}

function ChatBlocked({ children }: { children: ReactNode }) {
  return <ScrollBody>{children}</ScrollBody>
}

function RevisionTab({ product, reload, running }: { product: ProductDetail; reload: () => Promise<void>; running: boolean }) {
  const { settings } = useSettings()
  const next = product.version + 1
  const toolkit = useMemo(() => reviseToolkit(product.slug, next, () => void reload()), [product.slug, next, reload])
  const initialMessages = useMemo(
    () => [
      {
        role: "assistant" as const,
        content:
          `想加什么新功能或修改业务规则？直接告诉我，比如「每周日晚上自动汇总本周数据发给负责人」。\n\n` +
          `我最多追问一个问题，然后整理成变更草稿给你确认。确认后 PRD 升至 V${next}，未受影响的推导阶段会直接复用缓存。`,
      },
    ],
    [next],
  )

  if (!settings.configured) return <ChatBlocked><ModeCallouts /></ChatBlocked>
  if (running) return <ChatBlocked><Callout tone="info" title="正在推导">请等当前推导完成后再追加新需求。</Callout></ChatBlocked>
  return (
    <ChatProvider
      key={`revise:${product.version}`}
      endpoint={chatEndpoints.revise(product.slug)}
      toolkit={toolkit}
      persist={{ slug: product.slug, kind: "revise" }}
      initialMessages={initialMessages}
    >
      <SeedComposer slug={product.slug} />
      <ChatPane hint={`当前版本 V${product.version}。新增需求会自动归档到版本历史。`} placeholder="描述你想新增或修改的需求…" />
    </ChatProvider>
  )
}

function SeedComposer({ slug }: { slug: string }) {
  const aui = useAui()
  useEffect(() => {
    let seed: string | null = null
    try {
      seed = sessionStorage.getItem(reviseSeedKey(slug))
      sessionStorage.removeItem(reviseSeedKey(slug))
    } catch {
      /* ignore */
    }
    if (seed) aui.composer.setText(seed)
  }, [aui, slug])
  return null
}

const OPENING_CHIPS = ["帮我想想", "跳过这题"]

function AnswersTab({ product, reload, running }: { product: ProductDetail; reload: () => Promise<void>; running: boolean }) {
  const { settings } = useSettings()
  const questions = product.plan!.unknowns
  const toolkit = useMemo(() => answersToolkit(product.slug, () => void reload()), [product.slug, reload])
  const initialMessages = useMemo(
    () => [{ role: "assistant" as const, content: product.answer_intro }],
    [product.answer_intro],
  )
  const chatKey = `answers:${product.slug}:${fingerprint(questions)}`

  if (!questions.length) {
    return <ChatBlocked><Callout tone="ok" title="没有待确认的问题">当前方案的边界与关键事实已完整，无需补充。</Callout></ChatBlocked>
  }
  if (!settings.configured) return <ChatBlocked><ModeCallouts /></ChatBlocked>
  if (running) {
    return <ChatBlocked><Callout tone="info" title="正在根据你的回答重新推导">完成后这里会自动刷新为最新待确认问题。</Callout></ChatBlocked>
  }
  return (
    <ChatProvider
      key={chatKey}
      endpoint={chatEndpoints.answers(product.slug)}
      toolkit={toolkit}
      persist={{ slug: product.slug, kind: "answers" }}
      initialMessages={initialMessages}
      initialChips={OPENING_CHIPS}
    >
      <ChatPane hint="对话进度自动持久化，切走再回来或重启后可无缝继续。" placeholder="输入你的回答…" />
    </ChatProvider>
  )
}
