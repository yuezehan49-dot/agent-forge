import {
  BoxesIcon,
  LayoutDashboardIcon,
  RefreshCwIcon,
  ScanSearchIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { BrandLogo, ThemeProvider, ThemeToggle } from "@/components/brand"
import { CommandPalette } from "@/components/command-palette"
import { SettingsContext, ShellContext } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { api, type AuditSummary, type DashboardStats, type ProductSummary, type Settings } from "@/lib/api"
import { productHref, useRoute, type Route } from "@/lib/route"
import { cn } from "@/lib/utils"
import { AuditsPage } from "@/pages/audits"
import { HomePage } from "@/pages/home"
import { NewProductPage } from "@/pages/new-product"
import { ProductPage } from "@/pages/product"
import { SettingsPage } from "@/pages/settings"

type NavItem = { href: string; label: string; icon: LucideIcon; desc?: string; badge?: string; active: boolean; title?: string }

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const Icon = item.icon
  return (
    <a
      href={item.href}
      onClick={onNavigate}
      title={item.title}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-xl px-3 text-sm transition-all",
        item.desc ? "min-h-[48px] py-1.5" : "h-9",
        item.active
          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_18%,transparent)]"
          : "text-text-secondary hover:bg-muted hover:text-foreground",
      )}
    >
      {item.active && (
        <span className="absolute start-0 top-2 bottom-2 w-[3px] rounded-e-full bg-primary" />
      )}
      <Icon className={cn("size-4 shrink-0 transition-colors", item.active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate">{item.label}</span>
          {item.badge && (
            <span className="ms-auto rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
              {item.badge}
            </span>
          )}
        </span>
        {item.desc && <span className="block truncate text-[11px] text-muted-foreground">{item.desc}</span>}
      </span>
    </a>
  )
}

function productDesc(p: ProductSummary) {
  if (!p.has_plan) return "待推导方案"
  if (!p.unknowns) return p.review_score != null ? `审稿 ${p.review_score} 分 · 已生成` : "方案已生成"
  return `待确认 ${p.unknowns} 题`
}

function Sidebar({
  route,
  settings,
  error,
  products,
  onRefresh,
  onNavigate,
  onOpenPalette,
}: {
  route: Route
  settings: Settings | null
  error: string
  products: ProductSummary[] | null
  onRefresh: () => void
  onNavigate: () => void
  onOpenPalette: () => void
}) {
  const settingsDesc = !settings
    ? undefined
    : settings.mock
      ? "离线演示模式"
      : settings.configured
        ? settings.model || "已配置模型"
        : "未配置模型"

  const nav: NavItem[] = [
    { href: "#/", label: "工作台", icon: LayoutDashboardIcon, active: route.page === "home" },
    { href: "#/new", label: "新建产品", icon: SparklesIcon, active: route.page === "new" },
    {
      href: "#/audits",
      label: "项目检查",
      icon: ScanSearchIcon,
      active: route.page === "audits" || route.page === "audit" || route.page === "audit-new",
    },
    { href: "#/settings", label: "模型设置", icon: SlidersHorizontalIcon, desc: settingsDesc, active: route.page === "settings" },
  ]

  return (
    <div className="flex h-full flex-col gap-3 p-3.5">
      {/* 品牌头 */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-1">
        <a href="#/" onClick={onNavigate} className="flex min-w-0 items-center gap-2.5">
          <BrandLogo className="size-8 shadow-sm" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[15px] font-bold tracking-tight">AgentForge</div>
            <div className="text-[11px] text-muted-foreground">智铸台 · 架构工坊</div>
          </div>
        </a>
        <div className="flex items-center gap-0.5">
          <ThemeToggle />
          <Button variant="ghost" size="icon-sm" className="hidden md:inline-flex" onClick={onRefresh} aria-label="刷新产品列表" title="刷新列表">
            <RefreshCwIcon className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={onNavigate} aria-label="关闭菜单">
            <XIcon className="size-4" />
          </Button>
        </div>
      </div>

      {/* 快捷搜索按钮 (⌘K) */}
      <button
        type="button"
        onClick={() => {
          onNavigate()
          onOpenPalette()
        }}
        className="flex h-9 shrink-0 items-center gap-2 rounded-xl border border-sidebar-border bg-background/70 px-3 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      >
        <SearchIcon className="size-3.5 shrink-0" />
        <span className="flex-1 text-start">快速搜索或跳转…</span>
        <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
      </button>

      {/* 主导航 */}
      <nav className="flex flex-col gap-1">
        {nav.map((item) => (
          <NavLink key={item.href} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      {/* 产品工作区列表 */}
      <div className="flex items-center justify-between px-2 pt-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
        <span>产品工作区</span>
        {products && products.length > 0 && <span className="font-mono">{products.length}</span>}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pe-0.5">
        {products?.length === 0 && (
          <div className="rounded-xl border border-dashed px-3 py-3 text-xs leading-relaxed text-muted-foreground">
            还没有产品，点上方「新建产品」从灵感或模板开始。
          </div>
        )}
        {products?.map((p) => (
          <NavLink
            key={p.slug}
            onNavigate={onNavigate}
            item={{
              href: productHref(p.slug),
              label: p.name,
              icon: BoxesIcon,
              badge: `V${p.version}`,
              desc: productDesc(p),
              title: p.name,
              active: route.page === "product" && route.slug === p.slug,
            }}
          />
        ))}
      </div>

      {/* 引擎状态栏 */}
      <div className="flex shrink-0 items-center gap-2 rounded-xl border border-sidebar-border bg-background/60 px-3 py-2 text-xs">
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            error ? "bg-bad" : settings ? "bg-ok shadow-[0_0_8px_var(--ok)]" : "bg-warn animate-pulse",
          )}
        />
        <span className={cn("min-w-0 flex-1 truncate", error ? "text-bad" : "text-muted-foreground")}>
          {error ? "引擎未连接，请检查启动终端" : settings ? (settings.mock ? "离线演示引擎就绪" : "本地引擎已连接") : "引擎启动中…"}
        </span>
      </div>
    </div>
  )
}

function AppShell() {
  const route = useRoute()
  const [settings, setSettings] = useState<Settings | null>(null)
  const [products, setProducts] = useState<ProductSummary[] | null>(null)
  const [audits, setAudits] = useState<AuditSummary[] | null>(null)
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null)
  const [error, setError] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  const reload = useCallback(async () => {
    try {
      setSettings(await api.settings())
      setError("")
    } catch (err) {
      setError((err as Error).message)
    }
  }, [])

  const reloadProducts = useCallback(async () => {
    try {
      setProducts((await api.products()).products)
    } catch {
      /* ignore sidebar refresh errors */
    }
  }, [])

  const reloadAudits = useCallback(async () => {
    try {
      setAudits((await api.audits()).audits)
    } catch {
      /* ignore sidebar refresh errors */
    }
  }, [])

  const reloadDashboard = useCallback(async () => {
    try {
      setDashboard(await api.dashboard())
    } catch {
      /* ignore dashboard refresh errors */
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const routeKey = route.page === "product" || route.page === "audit" ? `${route.page}:${route.slug}` : route.page
  useEffect(() => {
    reloadProducts()
    reloadAudits()
    reloadDashboard()
  }, [reloadProducts, reloadAudits, reloadDashboard, routeKey])

  // 全局 ⌘K / Ctrl+K 快捷键
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <TooltipProvider>
      <ShellContext.Provider
        value={{
          products,
          reloadProducts,
          audits,
          reloadAudits,
          dashboard,
          reloadDashboard,
          openSidebar: () => setSidebarOpen(true),
          openPalette: () => setPaletteOpen(true),
        }}
      >
        <div className="flex h-svh overflow-hidden bg-layout">
          <aside
            className={cn(
              "fixed inset-y-0 start-0 z-40 w-[276px] border-e border-sidebar-border bg-sidebar transition-transform md:static md:shrink-0 md:translate-x-0 md:border-e-0",
              sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
            )}
          >
            <Sidebar
              route={route}
              settings={settings}
              error={error}
              products={products}
              onRefresh={() => {
                reloadProducts()
                reloadAudits()
                reloadDashboard()
              }}
              onNavigate={closeSidebar}
              onOpenPalette={() => setPaletteOpen(true)}
            />
          </aside>
          {sidebarOpen && <div className="fixed inset-0 z-30 bg-foreground/25 backdrop-blur-[1px] md:hidden" onClick={closeSidebar} />}

          <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background shadow-[0_2px_16px_rgba(15,23,42,0.04)] md:my-2.5 md:me-2.5 md:rounded-2xl md:border md:border-border-strong">
            {error && <div className="mx-auto mt-10 max-w-xl px-4 text-center text-sm text-bad">{error}</div>}
            {settings && (
              <SettingsContext.Provider value={{ settings, reload }}>
                {route.page === "home" && <HomePage />}
                {route.page === "new" && <NewProductPage />}
                {route.page === "settings" && <SettingsPage />}
                {route.page === "product" && <ProductPage slug={route.slug} tab={route.tab} />}
                {(route.page === "audits" || route.page === "audit-new" || route.page === "audit") && (
                  <AuditsPage
                    slug={route.page === "audit" ? route.slug : undefined}
                    tab={route.page === "audit" ? route.tab : "report"}
                    newOpen={route.page === "audit-new"}
                  />
                )}
              </SettingsContext.Provider>
            )}
          </main>
        </div>

        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} products={products} audits={audits} />
      </ShellContext.Provider>
      <Toaster position="bottom-right" />
    </TooltipProvider>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  )
}
