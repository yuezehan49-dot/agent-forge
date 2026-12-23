import { CheckCircle2Icon, ExternalLinkIcon, KeyRoundIcon, SparklesIcon } from "lucide-react"
import { useState, type ReactNode } from "react"

import { Callout, Chip, Screen, TopBar, useSettings } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

function FormField({ label, htmlFor, help, children }: { label: string; htmlFor: string; help?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-medium">{label}</label>
      {children}
      {help && <div className="text-xs text-muted-foreground">{help}</div>}
    </div>
  )
}

export function SettingsPage() {
  const { settings, reload } = useSettings()
  const [provider, setProvider] = useState(settings.provider || "deepseek")
  const providerOf = (key: string) => settings.providers.find((p) => p.key === key) ?? settings.providers[0]
  const [model, setModel] = useState(
    settings.provider && settings.model !== providerOf(settings.provider)?.model ? settings.model : "",
  )
  const [key, setKey] = useState("")
  const [baseUrl, setBaseUrl] = useState(settings.base_url || "")
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("")

  const save = async () => {
    setBusy(true)
    setStatus("")
    try {
      const res = await api.saveSettings({ provider, api_key: key, model, base_url: baseUrl })
      setStatus(res.ok ? `已保存：${res.message}` : res.message)
      if (res.ok) {
        setKey("")
        await reload()
      }
    } catch (err) {
      setStatus(`保存失败：${(err as Error).message}`)
    }
    setBusy(false)
  }

  const current = providerOf(provider)
  const saved = settings.provider ? providerOf(settings.provider) : undefined
  const keyReusable = Boolean(settings.key_masked) && saved?.format === current.format

  return (
    <Screen>
      <TopBar
        title="模型设置"
        sub={settings.configured ? `当前生效：${settings.model || "已配置"}` : "尚未配置 API Key"}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[780px] flex-col gap-5 px-6 pt-7 pb-12">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[22px] font-bold tracking-tight">模型服务商与凭据</h1>
            <p className="text-sm text-text-secondary">
              需求访谈、方案推导、试玩模拟和代码审计共用此处配置。内置费用护栏（默认单次推导上限 40 次调用 / 150 万 tokens），密钥仅存放在本机 <code>.env</code> 文件中。
            </p>
          </div>

          {settings.mock && (
            <Callout tone="warn" className="mb-0" title="离线演示模式">
              当前不调用模型。这里保存的配置会写入本机 <code>.env</code>，下次正常启动时立即生效。
            </Callout>
          )}

          {/* 服务商可视化网格 */}
          <div className="flex flex-col gap-2">
            <div className="text-[13px] font-medium">选择模型服务商</div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {settings.providers.map((p) => {
                const selected = p.key === provider
                const isActiveSaved = settings.provider === p.key && settings.configured
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => {
                      setProvider(p.key)
                      setModel("")
                    }}
                    className={cn(
                      "flex flex-col gap-1.5 rounded-xl border p-3.5 text-start transition-all",
                      selected
                        ? "border-primary bg-secondary/70 shadow-[0_0_0_1px_var(--primary)]"
                        : "bg-card hover:border-primary/40 hover:bg-surface-subtle",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{p.name}</span>
                      {isActiveSaved && <CheckCircle2Icon className="size-4 shrink-0 text-ok" />}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-mono text-[11px] text-muted-foreground">{p.model}</span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-1">
                      {p.badge && <Chip tone={p.key === "deepseek" ? "ok" : "ask"} className="h-[19px] text-[10px]">{p.badge}</Chip>}
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground uppercase">
                        {p.format}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 凭据表单卡片 */}
          <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <KeyRoundIcon className="size-4 text-primary" />
                <span className="text-sm font-semibold">{current.name} 连接配置</span>
              </div>
              {current.key_page && (
                <a
                  className="inline-flex items-center gap-1 text-xs font-medium text-link hover:underline"
                  href={current.key_page}
                  target="_blank"
                  rel="noopener"
                >
                  申请 API Key
                  <ExternalLinkIcon className="size-3" />
                </a>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="模型名（可选）" htmlFor="model" help="留空将使用该服务商推荐的默认模型。">
                <Input
                  id="model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={`默认：${current.model}`}
                  className="h-9 font-mono text-[13px]"
                  spellCheck={false}
                />
              </FormField>

              <FormField
                label="API Key"
                htmlFor="key"
                help={
                  keyReusable
                    ? `已保存（${settings.key_masked}），不修改则留空即可。`
                    : "仅保存于本机 .env，不会上传至第三方。"
                }
              >
                <Input
                  id="key"
                  type="password"
                  autoComplete="off"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder={keyReusable ? `已保存（${settings.key_masked}），留空沿用` : "粘贴 API Key"}
                  className="h-9 font-mono text-[13px]"
                />
              </FormField>
            </div>

            {current.custom_base && (
              <FormField
                label="自定义接口地址（Base URL）"
                htmlFor="base"
                help="填写到 /v1 为止，引擎会自动拼接 /chat/completions。兼容任意 OpenAI 格式中转或本地模型网关。"
              >
                <Input
                  id="base"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.example.com/v1"
                  className="h-9 font-mono text-[13px]"
                  spellCheck={false}
                />
              </FormField>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <span
                className={cn(
                  "min-w-0 flex-1 text-[13px] text-text-secondary",
                  status.startsWith("已保存") && "text-ok font-medium",
                  status.startsWith("保存失败") && "text-bad font-medium",
                )}
              >
                {busy ? "正在测试模型连接…" : status}
              </span>
              <Button onClick={save} disabled={busy}>
                <SparklesIcon className="me-1.5 size-4" />
                测试连接并保存
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Screen>
  )
}
