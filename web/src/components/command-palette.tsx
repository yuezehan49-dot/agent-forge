import {
  BoxesIcon,
  FolderSearchIcon,
  HomeIcon,
  MoonIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  SunIcon,
  type LucideIcon,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { useTheme } from "@/components/brand"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { AuditSummary, ProductSummary } from "@/lib/api"
import { auditHref, productHref } from "@/lib/route"
import { cn } from "@/lib/utils"

type CommandItem = {
  id: string
  group: string
  label: string
  desc?: string
  icon: LucideIcon
  run: () => void
}

export function CommandPalette({
  open,
  onOpenChange,
  products,
  audits,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  products: ProductSummary[] | null
  audits: AuditSummary[] | null
}) {
  const { theme, toggle } = useTheme()
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)

  const go = (hash: string) => {
    location.hash = hash
    onOpenChange(false)
  }

  const items = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      { id: "nav-home", group: "快捷导航", label: "工作台首页", desc: "查看所有产品与全局统计", icon: HomeIcon, run: () => go("#/") },
      { id: "nav-new", group: "快捷导航", label: "新建 Agent 产品", desc: "对话访谈或从场景模板快速启动", icon: SparklesIcon, run: () => go("#/new") },
      { id: "nav-audits", group: "快捷导航", label: "项目代码检查", desc: "扫描已有 Agent 项目并生成差距报告", icon: FolderSearchIcon, run: () => go("#/audits") },
      { id: "nav-settings", group: "快捷导航", label: "模型与渠道设置", desc: "切换 DeepSeek / 通义千问 / OpenRouter 等模型", icon: SlidersHorizontalIcon, run: () => go("#/settings") },
      {
        id: "act-theme",
        group: "外观",
        label: theme === "dark" ? "切换到浅色主题（蓝图宣纸）" : "切换到深色主题（曜石深空）",
        icon: theme === "dark" ? SunIcon : MoonIcon,
        run: () => {
          toggle()
          onOpenChange(false)
        },
      },
    ]
    const prodItems: CommandItem[] = (products ?? []).map((p) => ({
      id: `p:${p.slug}`,
      group: "产品工作区",
      label: p.name,
      desc: `V${p.version} · ${p.has_plan ? (p.unknowns ? `待确认 ${p.unknowns}` : "方案已生成") : "待推导"}`,
      icon: BoxesIcon,
      run: () => go(productHref(p.slug)),
    }))
    const auditItems: CommandItem[] = (audits ?? []).map((a) => ({
      id: `a:${a.slug}`,
      group: "项目检查记录",
      label: a.name,
      desc: a.verdict || a.root,
      icon: FolderSearchIcon,
      run: () => go(auditHref(a.slug)),
    }))
    return [...prodItems, ...auditItems, ...base]
  }, [products, audits, theme, toggle])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) =>
      `${item.label} ${item.desc ?? ""} ${item.group}`.toLowerCase().includes(q),
    )
  }, [items, query])

  useEffect(() => {
    if (open) {
      setQuery("")
      setActive(0)
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === "Enter" && filtered[active]) {
      e.preventDefault()
      filtered[active].run()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[540px]" onKeyDown={onKeyDown}>
        <DialogHeader className="sr-only">
          <DialogTitle>快速搜索与命令</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2.5 border-b px-4 py-3">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索产品、检查记录或快捷命令…"
            className="h-7 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          />
          <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">ESC</kbd>
        </div>
        <div className="max-h-[360px] overflow-y-auto p-2">
          {!filtered.length ? (
            <div className="py-10 text-center text-sm text-muted-foreground">没有找到匹配项</div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon
              const showGroup = idx === 0 || filtered[idx - 1].group !== item.group
              return (
                <div key={item.id}>
                  {showGroup && (
                    <div className="px-2.5 pt-2.5 pb-1 font-mono text-[11px] font-medium text-muted-foreground uppercase first:pt-1">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={item.run}
                    onMouseEnter={() => setActive(idx)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm transition-colors",
                      idx === active ? "bg-secondary text-foreground" : "text-text-secondary hover:bg-muted",
                    )}
                  >
                    <Icon className={cn("size-4 shrink-0", idx === active ? "text-primary" : "text-muted-foreground")} />
                    <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
                    {item.desc && <span className="max-w-[200px] truncate text-xs text-muted-foreground">{item.desc}</span>}
                  </button>
                </div>
              )
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
