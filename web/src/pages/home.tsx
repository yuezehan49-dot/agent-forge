import {
  ArrowRightIcon,
  BoxesIcon,
  CheckCircle2Icon,
  DownloadIcon,
  HelpCircleIcon,
  LayoutGridIcon,
  ListIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  Trash2Icon,
  ZapIcon,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { BrandLogo } from "@/components/brand"
import { Card, Chip, ModeCallouts, Screen, ScrollBody, TopBar, formatTokens, timeAgo, useShell } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { api, handoffUrl, type ProductSummary, type ProductTemplate } from "@/lib/api"
import { productHref } from "@/lib/route"
import { cn } from "@/lib/utils"
import { TEMPLATE_SEED_KEY } from "@/pages/new-product"

type FilterKind = "all" | "ready" | "pending" | "draft"

const STEPS = [
  ["01", "对话提炼需求", "用自然语言说出点子或直接选用场景模板，AI 追问目标、边界与风险，整理成结构化 PRD。"],
  ["02", "推导七层架构", "自动完成需求拆解、17 项 Harness 组件选型、工具清单、系统提示词与独立审稿。"],
  ["03", "试玩验证与交接", "在沙箱里扮演用户试玩验证，一键导出交接包（含参考组件与 Mermaid 架构图）。"],
]

export function HomePage() {
  const { products, dashboard, reloadProducts, reloadDashboard } = useShell()
  const [templates, setTemplates] = useState<ProductTemplate[]>([])
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<FilterKind>("all")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [renameTarget, setRenameTarget] = useState<ProductSummary | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<ProductSummary | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.templates().then((r) => setTemplates(r.templates), () => {})
  }, [])

  const launchTemplate = (tpl: ProductTemplate) => {
    try {
      sessionStorage.setItem(TEMPLATE_SEED_KEY, tpl.idea)
    } catch {
      /* ignore */
    }
    location.hash = "#/new"
  }

  const doRename = async () => {
    if (!renameTarget || !renameValue.trim()) return
    setBusy(true)
    try {
      await api.renameProduct(renameTarget.slug, renameValue.trim())
      toast.success("产品已重命名")
      setRenameTarget(null)
      await Promise.all([reloadProducts(), reloadDashboard()])
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const doDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    try {
      await api.deleteProduct(deleteTarget.slug)
      toast.success(`已删除「${deleteTarget.name}」`)
      setDeleteTarget(null)
      await Promise.all([reloadProducts(), reloadDashboard()])
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const filtered = useMemo(() => {
    const list = [...(products ?? [])].sort((a, b) => b.updated - a.updated)
    return list.filter((p) => {
      if (filter === "ready" && (!p.has_plan || p.unknowns > 0)) return false
      if (filter === "pending" && (!p.has_plan || p.unknowns === 0)) return false
      if (filter === "draft" && p.has_plan) return false
      const q = query.trim().toLowerCase()
      if (!q) return true
      return `${p.name} ${p.one_liner ?? ""} ${p.slug}`.toLowerCase().includes(q)
    })
  }, [products, filter, query])

  if (!products) return <Screen><TopBar title="工作台" /></Screen>

  const newButton = (
    <Button size="sm" nativeButton={false} render={<a href="#/new" />}>
      <PlusIcon className="me-1 size-4" />
      新建产品
    </Button>
  )

  if (!products.length) {
    return (
      <Screen>
        <TopBar title="工作台" actions={newButton} />
        <ScrollBody className="max-w-[980px]">
          <ModeCallouts />
          {/* Hero 卡片 */}
          <div className="bg-blueprint-grid relative overflow-hidden rounded-2xl border bg-surface-subtle p-7 md:p-9">
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <BrandLogo className="size-10 shadow-md" />
                <Chip tone="ask">AgentForge · 智铸台</Chip>
              </div>
              <h1 className="text-2xl font-bold tracking-tight md:text-[32px]">
                把一个模糊想法，锻造成<span className="text-brand-gradient">可落地的 Agent 架构方案</span>
              </h1>
              <p className="max-w-2xl text-[15px] leading-relaxed text-text-secondary">
                无需先写冗长的 PRD，也不必纠结组件选型。通过多轮对话或高频场景模板，自动产出需求拆解、17 项 Harness 机制选型、七层架构图、可交互试玩与开发者交接包。
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button nativeButton={false} render={<a href="#/new" />}>
                  <SparklesIcon className="me-1.5 size-4" />
                  对话新建产品
                </Button>
                <Button variant="outline" nativeButton={false} render={<a href="#/audits" />}>
                  检查已有 Agent 项目 →
                </Button>
              </div>
            </div>
          </div>

          {/* 三步工作流 */}
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {STEPS.map(([num, title, desc]) => (
              <Card key={num} className="gap-2">
                <span className="font-mono text-xs font-semibold text-primary">{num}</span>
                <div className="text-[15px] font-semibold">{title}</div>
                <p className="text-[13px] leading-relaxed text-muted-foreground">{desc}</p>
              </Card>
            ))}
          </div>

          {/* 场景模板速启 */}
          {templates.length > 0 && (
            <section className="mt-8">
              <div className="mb-3.5 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">热门场景模板 · 一键起步</h2>
                  <p className="text-xs text-muted-foreground">点选任意行业模板，自动带入需求访谈并按你的业务细节微调</p>
                </div>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => launchTemplate(tpl)}
                    className="group flex flex-col gap-2 rounded-xl border bg-card p-4 text-start transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Chip tone="ask">{tpl.category}</Chip>
                      <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                    <div className="text-[15px] font-semibold group-hover:text-primary">{tpl.name}</div>
                    <p className="line-clamp-2 flex-1 text-xs leading-relaxed text-text-secondary">{tpl.tagline}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {tpl.tags.map((tag) => (
                        <span key={tag} className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </ScrollBody>
      </Screen>
    )
  }

  return (
    <Screen>
      <TopBar
        title={
          <>
            工作台
            <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs font-medium text-primary">
              {products.length}
            </span>
          </>
        }
        actions={newButton}
      />
      <ScrollBody className="max-w-[1080px]">
        <ModeCallouts />

        {/* 顶部 4 格 KPI 仪表盘 */}
        {dashboard && (
          <div className="mb-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              icon={BoxesIcon}
              label="产品工作区"
              value={String(dashboard.product_count)}
              sub={`已生成方案 ${dashboard.planned_count} 个`}
              tone="primary"
            />
            <KpiCard
              icon={CheckCircle2Icon}
              label="审稿平均得分"
              value={dashboard.avg_review_score != null ? `${dashboard.avg_review_score}` : "—"}
              sub={`审稿通过 ${dashboard.review_passed_count} / ${dashboard.planned_count}`}
              tone="ok"
            />
            <KpiCard
              icon={HelpCircleIcon}
              label="待确认问题"
              value={String(dashboard.total_unknowns)}
              sub={dashboard.total_unknowns ? "点击产品进入对话逐题答复" : "所有产品需求已对齐"}
              tone="ask"
            />
            <KpiCard
              icon={ZapIcon}
              label="累计模型消耗"
              value={formatTokens(dashboard.total_tokens)}
              sub={`共调用 ${dashboard.total_calls} 次 · 检查 ${dashboard.audit_count} 个项目`}
              tone="warn"
            />
          </div>
        )}

        {/* 工具栏：搜索 + 状态筛选 + 视图切换 */}
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="按名称或定位筛选产品…"
              className="h-9 ps-9"
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
            {(
              [
                ["all", "全部"],
                ["pending", "待确认"],
                ["ready", "已就绪"],
                ["draft", "未推导"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={cn(
                  "h-7 rounded-md px-2.5 text-xs font-medium transition-colors",
                  filter === k ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-0.5 rounded-lg border p-0.5">
            <Button variant={view === "grid" ? "secondary" : "ghost"} size="icon-sm" onClick={() => setView("grid")} aria-label="网格视图">
              <LayoutGridIcon className="size-3.5" />
            </Button>
            <Button variant={view === "list" ? "secondary" : "ghost"} size="icon-sm" onClick={() => setView("list")} aria-label="列表视图">
              <ListIcon className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* 产品展示区 */}
        {!filtered.length ? (
          <Card className="items-center py-10 text-center">
            <p className="text-sm text-muted-foreground">没有符合当前筛选条件的产品</p>
            <Button variant="outline" size="sm" onClick={() => { setQuery(""); setFilter("all") }}>
              重置筛选
            </Button>
          </Card>
        ) : view === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <div
                key={p.slug}
                className="group relative flex flex-col gap-3 rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <a href={productHref(p.slug)} className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
                        V{p.version}
                      </span>
                      <h3 className="truncate text-[15px] font-semibold group-hover:text-primary">{p.name}</h3>
                    </div>
                  </a>
                  <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    {p.has_plan && (
                      <Button variant="ghost" size="icon-sm" nativeButton={false} render={<a href={handoffUrl(p.slug)} download />} title="导出交接包">
                        <DownloadIcon className="size-3.5" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => { setRenameTarget(p); setRenameValue(p.name) }}
                      title="重命名"
                    >
                      <PencilIcon className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setDeleteTarget(p)}
                      title="删除产品"
                      className="text-muted-foreground hover:text-bad"
                    >
                      <Trash2Icon className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <a href={productHref(p.slug)} className="flex flex-1 flex-col gap-3">
                  <p className="line-clamp-2 min-h-[38px] text-[13px] leading-relaxed text-text-secondary">
                    {p.one_liner || "点击进入查看需求文档与架构推导进度"}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2 border-t">
                    {!p.has_plan ? (
                      <Chip>待推导方案</Chip>
                    ) : p.unknowns ? (
                      <Chip tone="ask">{p.unknowns} 个待确认</Chip>
                    ) : (
                      <Chip tone="ok">方案已就绪</Chip>
                    )}
                    {p.has_plan && p.review_score != null && (
                      <Chip tone={p.review_ok ? "ok" : "warn"}>审稿 {p.review_score} 分</Chip>
                    )}
                    {p.has_plan && p.required_components ? (
                      <Chip>{p.required_components} 必选组件</Chip>
                    ) : null}
                    <span className="ms-auto text-[11px] text-muted-foreground">{timeAgo(p.updated)}</span>
                  </div>
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-card">
            <div className="grid grid-cols-[1fr_auto] gap-3 border-b bg-muted/40 px-4 py-2 text-xs text-muted-foreground sm:grid-cols-[56px_1fr_140px_92px_96px]">
              <span className="hidden sm:block">版本</span>
              <span>产品</span>
              <span className="hidden sm:block">状态</span>
              <span className="hidden sm:block">更新</span>
              <span className="text-end">操作</span>
            </div>
            {filtered.map((p) => (
              <div
                key={p.slug}
                className="grid grid-cols-[1fr_auto] items-center gap-3 border-b px-4 py-3 last:border-b-0 hover:bg-surface-subtle sm:grid-cols-[56px_1fr_140px_92px_96px]"
              >
                <span className="hidden font-mono text-xs font-semibold text-primary sm:block">V{p.version}</span>
                <a href={productHref(p.slug)} className="min-w-0">
                  <div className="truncate font-medium hover:text-primary">{p.name}</div>
                  {p.one_liner && <div className="truncate text-xs text-muted-foreground">{p.one_liner}</div>}
                </a>
                <span className="hidden sm:block">
                  {!p.has_plan ? (
                    <Chip>待推导方案</Chip>
                  ) : p.unknowns ? (
                    <Chip tone="ask">{p.unknowns} 个待确认</Chip>
                  ) : (
                    <Chip tone="ok">方案已就绪</Chip>
                  )}
                </span>
                <span className="hidden text-xs text-muted-foreground sm:block">{timeAgo(p.updated)}</span>
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => { setRenameTarget(p); setRenameValue(p.name) }} title="重命名">
                    <PencilIcon className="size-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(p)} title="删除" className="hover:text-bad">
                    <Trash2Icon className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-6 text-xs text-muted-foreground">
          提示：按 <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px]">⌘K</kbd>（Windows 按 Ctrl+K）随时快速搜索产品、切换深浅主题或跳转页面。工作区文件保存在本地 <code>out/</code> 目录。
        </p>
      </ScrollBody>

      {/* 重命名弹窗 */}
      <Dialog open={!!renameTarget} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>重命名产品</DialogTitle>
            <DialogDescription>将同步更新 PRD.md 中的产品名称，工作区目录名与链接保持不变。</DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            maxLength={60}
            onKeyDown={(e) => e.key === "Enter" && doRename()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameTarget(null)}>取消</Button>
            <Button onClick={doRename} disabled={busy || !renameValue.trim()}>保存名称</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认弹窗 */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>删除「{deleteTarget?.name}」？</DialogTitle>
            <DialogDescription>
              将永久删除本地工作区 <code>out/{deleteTarget?.slug}</code> 下的 PRD、方案、对话记录与历史快照，此操作不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>取消</Button>
            <Button variant="destructive" onClick={doDelete} disabled={busy}>确认删除</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Screen>
  )
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: typeof BoxesIcon
  label: string
  value: string
  sub: string
  tone: "primary" | "ok" | "ask" | "warn"
}) {
  const iconTone = {
    primary: "bg-secondary text-primary",
    ok: "bg-ok-soft text-ok",
    ask: "bg-ask-soft text-ask",
    warn: "bg-warn-soft text-warn",
  }[tone]
  return (
    <div className="flex flex-col gap-2 rounded-2xl border bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={cn("grid size-7 place-items-center rounded-lg", iconTone)}>
          <Icon className="size-4" />
        </span>
      </div>
      <div className="font-mono text-2xl font-bold tracking-tight">{value}</div>
      <div className="truncate text-[11px] text-muted-foreground">{sub}</div>
    </div>
  )
}
