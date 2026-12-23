import { MoonIcon, SunIcon } from "lucide-react"
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Theme = "light" | "dark"

const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null)

function readInitialTheme(): Theme {
  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
    return "dark"
  }
  return "light"
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    try {
      localStorage.setItem("af:theme", theme)
    } catch {
      /* ignore storage errors */
    }
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"))
  }, [])

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("ThemeProvider missing")
  return ctx
}

/** AgentForge 智铸台：原创几何棱镜星火 SVG Logo */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-7 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="af-brand-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b5bdb" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="9" fill="url(#af-brand-grad)" />
      <path
        d="M18 6.8L27.5 12.3V23.3L18 28.8L8.5 23.3V12.3L18 6.8Z"
        stroke="white"
        strokeOpacity="0.92"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M18 12.2L22.8 20.4H13.2L18 12.2Z" fill="white" />
      <circle cx="18" cy="23.5" r="1.8" fill="#fbbf24" />
    </svg>
  )
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={toggle}
      className={className}
      aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
      title={theme === "dark" ? "切换到浅色主题（蓝图宣纸）" : "切换到深色主题（曜石深空）"}
    >
      {theme === "dark" ? <SunIcon className="size-4 text-amber-400" /> : <MoonIcon className="size-4 text-text-secondary" />}
    </Button>
  )
}
