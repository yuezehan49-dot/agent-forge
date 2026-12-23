import { CircleCheckIcon, CircleXIcon, InfoIcon, MenuIcon, TriangleAlertIcon } from "lucide-react"
import { createContext, useContext, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { AuditSummary, DashboardStats, Decision, ProductSummary, Settings } from "@/lib/api"
import { cn } from "@/lib/utils"

export const SettingsContext = createContext<{ settings: Settings; reload: () => Promise<void> } | null>(null)

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error("SettingsContext missing")
  return ctx
}

/** 应用外壳：侧边栏里的产品、项目检查、仪表盘统计、窄屏菜单与 ⌘K 命令面板开关。 */
export const ShellContext = createContext<{
  products: ProductSummary[] | null
  reloadProducts: () => Promise<void>
  audits: AuditSummary[] | null
  reloadAudits: () => Promise<void>
  dashboard: DashboardStats | null
  reloadDashboard: () => Promise<void>
  openSidebar: () => void
  openPalette: () => void
} | null>(null)

export function useShell() {
  const ctx = useContext(ShellContext)
  if (!ctx) throw new Error("ShellContext missing")
  return ctx
}

/** 每页顶部的标题栏：56px 高、磨砂轻底、左边标题与副标题，右边操作区。 */
export function TopBar({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  const { openSidebar } = useShell()
  return (
    <header className="flex h-[56px] shrink-0 items-center gap-3 border-b bg-background/85 px-3 backdrop-blur-md md:px-6">
      <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={openSidebar} aria-label="打开菜单">
        <MenuIcon />
      </Button>
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <div className="flex shrink-0 items-center gap-2 text-[15px] font-semibold tracking-tight">{title}</div>
        {sub && <div className="hidden truncate text-[13px] text-muted-foreground sm:block">{sub}</div>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  )
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("font-mono text-[11px] font-medium tracking-widest text-muted-foreground uppercase", className)}>
      {children}
    </div>
  )
}

export function Screen({ children }: { children: ReactNode }) {
  return <div className="flex min-h-0 flex-1 flex-col">{children}</div>
}

export const READING = "max-w-[760px]"

export function ScrollBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className={cn("mx-auto w-full max-w-[860px] px-6 pt-6 pb-12 md:px-8", className)}>{children}</div>
    </div>
  )
}

const CALLOUT = {
  info: { box: "bg-ask-soft border border-ask/20", icon: InfoIcon, color: "text-ask" },
  warn: { box: "bg-warn-soft border border-warn/25", icon: TriangleAlertIcon, color: "text-warn" },
  bad: { box: "bg-bad-soft border border-bad/25", icon: CircleXIcon, color: "text-bad" },
  ok: { box: "bg-ok-soft border border-ok/25", icon: CircleCheckIcon, color: "text-ok" },
} as const

export function Callout({
  tone = "info",
  title,
  children,
  action,
  className,
}: {
  tone?: keyof typeof CALLOUT
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  const { box, icon: Icon, color } = CALLOUT[tone]
  return (
    <div className={cn("mb-5 flex flex-col gap-2", className)}>
      <div className={cn("flex gap-2.5 rounded-xl", children ? "px-4 py-3" : "px-3.5 py-2.5", box)}>
        <Icon className={cn("mt-px shrink-0", children ? "size-[18px]" : "size-4", color)} />
        <div className="min-w-0 flex-1 leading-5">
          <div className="text-sm font-semibold">{title}</div>
          {children && <div className="mt-0.5 text-[13px] text-text-secondary">{children}</div>}
        </div>
      </div>
      {action && <div className="flex gap-2">{action}</div>}
    </div>
  )
}

export function ModeCallouts() {
  const { settings } = useSettings()
  if (settings.mock) {
    return (
      <Callout tone="warn" title="离线演示模式">
        不调用模型，回复和方案都是按关键词生成的占位内容，用于预览完整工作流，不能用于真实产品决策。
      </Callout>
    )
  }
  if (!settings.configured) {
    return (
      <Callout
        tone="warn"
        title="第一步：配置推理模型"
        action={<Button size="sm" nativeButton={false} render={<a href="#/settings" />}>前往模型设置</Button>}
      >
        AgentForge 依靠大模型完成需求访谈、架构推导、试玩模拟与代码审计。推荐 DeepSeek、通义千问或 OpenRouter。
      </Callout>
    )
  }
  return null
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2.5 rounded-xl border bg-card px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]", className)}>
      {children}
    </div>
  )
}

export const DECISIONS: { key: Decision; tone: "ok" | "warn" | "ask" | "muted"; hint: string; bar: string }[] = [
  { key: "必选", tone: "ok", hint: "第一版核心机制", bar: "bg-ok" },
  { key: "二期", tone: "warn", hint: "后续版本迭代", bar: "bg-warn" },
  { key: "待确认", tone: "ask", hint: "取决于待确认问题的回答", bar: "bg-ask" },
  { key: "放弃", tone: "muted", hint: "当前场景不需要", bar: "bg-muted-foreground/30" },
]

const TONE = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  ask: "bg-ask-soft text-ask",
  muted: "bg-muted text-text-secondary",
  bad: "bg-bad-soft text-bad",
  ink: "bg-primary text-primary-foreground",
} as const

export function Chip({ tone = "muted", children, className }: { tone?: keyof typeof TONE; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center rounded-md px-2 text-xs font-medium whitespace-nowrap", TONE[tone], className)}>
      {children}
    </span>
  )
}

export function timeAgo(ts: number) {
  const s = Math.max(0, Date.now() / 1000 - ts)
  if (s < 60) return "刚刚"
  if (s < 3600) return `${Math.floor(s / 60)} 分钟前`
  if (s < 86400) return `${Math.floor(s / 3600)} 小时前`
  const d = new Date(ts * 1000)
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`
}

export function formatTokens(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}
