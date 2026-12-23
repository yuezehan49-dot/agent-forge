import { useAui } from "@assistant-ui/react"
import { ArrowUpRightIcon, SparklesIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { BrandLogo } from "@/components/brand"
import { Thread } from "@/components/assistant-ui/elements/thread.aui"
import { ChatProvider } from "@/components/chat/chat-runtime"
import { useChatControls } from "@/components/chat/chat-storage"
import { RestartButton } from "@/components/chat/restart-button"
import { intakeToolkit } from "@/components/chat/tool-cards"
import { Chip, ModeCallouts, Screen, ScrollBody, TopBar, useSettings } from "@/components/common"
import { Button } from "@/components/ui/button"
import { api, chatEndpoints, type ProductTemplate } from "@/lib/api"

export const TEMPLATE_SEED_KEY = "af:template-seed"

const STARTERS = [
  "帮社区面包店回复顾客微信的 AI 客服，能查今天的面包、接预订",
  "做一个接入 Git 仓库的 PR 评审 Agent，自动扫描风险并给出改进建议",
  "每天早上自动整理我的工作邮件和日程，挑出要回的并起草回复草稿",
]

function TemplatePicker() {
  const aui = useAui()
  const [templates, setTemplates] = useState<ProductTemplate[]>([])

  useEffect(() => {
    api.templates().then((r) => setTemplates(r.templates), () => {})
  }, [])

  if (!templates.length) return null

  return (
    <div className="mt-4 w-full">
      <div className="mb-2.5 flex items-center justify-between text-xs text-muted-foreground">
        <span>或从垂直场景模板快速开始</span>
        <span className="font-mono">{templates.length} 套模板</span>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {templates.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => aui.composer.setText(tpl.idea)}
            className="group flex flex-col gap-1.5 rounded-xl border bg-card p-3 text-start transition-all hover:border-primary/40 hover:bg-surface-subtle"
          >
            <div className="flex items-center justify-between gap-2">
              <Chip tone="ask">{tpl.category}</Chip>
              <ArrowUpRightIcon className="size-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
            </div>
            <div className="text-[13px] font-semibold group-hover:text-primary">{tpl.name}</div>
            <div className="line-clamp-2 text-xs text-muted-foreground">{tpl.tagline}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

function Welcome() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="bg-blueprint-grid flex size-14 items-center justify-center rounded-2xl border bg-surface-subtle shadow-xs">
        <BrandLogo className="size-9" />
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-primary">
          <SparklesIcon className="size-3" />
          需求访谈模式
        </div>
        <h1 className="text-2xl font-bold tracking-tight">说说你想铸造的 AI Agent</h1>
        <p className="max-w-lg text-sm text-text-secondary">
          我会一次问你一个关键问题，帮你把模糊想法沉淀为结构化需求草稿。拿不准的地方直接说「不知道」，交给后续推导。
        </p>
      </div>
      <TemplatePicker />
    </div>
  )
}

function SeedTemplateComposer() {
  const aui = useAui()
  useEffect(() => {
    try {
      const seed = sessionStorage.getItem(TEMPLATE_SEED_KEY)
      if (seed) {
        sessionStorage.removeItem(TEMPLATE_SEED_KEY)
        aui.composer.setText(seed)
      }
    } catch {
      /* ignore */
    }
  }, [aui])
  return null
}

function Finished() {
  const { restart } = useChatControls()
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 pt-3.5 pb-2 text-[13px] text-muted-foreground">
      这个产品已开始推导。
      <Button variant="outline" size="sm" onClick={restart}>
        再新建一个产品
      </Button>
    </div>
  )
}

export function NewProductPage() {
  const { settings } = useSettings()
  if (!settings.configured) {
    return (
      <Screen>
        <TopBar title="新建产品" />
        <ScrollBody>
          <ModeCallouts />
        </ScrollBody>
      </Screen>
    )
  }
  return (
    <Screen>
      <ChatProvider endpoint={chatEndpoints.intake} toolkit={intakeToolkit} starters={STARTERS} storageKey="intake">
        <SeedTemplateComposer />
        <TopBar title="新建产品" sub="对话追问提炼 PRD，或点选下方模板快速填充" actions={<RestartButton label="重新开始" />} />
        {settings.mock && (
          <div className="mx-auto w-full max-w-[808px] px-6 pt-4">
            <ModeCallouts />
          </div>
        )}
        <div className="min-h-0 flex-1">
          <Thread components={{ Welcome, Finished }} placeholder="描述你想做的 AI Agent，或点选上方模板一键填入…" />
        </div>
      </ChatProvider>
    </Screen>
  )
}
