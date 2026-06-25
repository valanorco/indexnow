"use client"

import { useState, useCallback } from "react"
import { Loader2, RefreshCw, Download, Send, Trash2, CheckCircle2, XCircle, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ENGINES,
  type Engine,
  type SubmitResult,
  generateKey,
  normalizeHost,
  parseUrlsFromText,
  parseUrlsFromXml,
  isSitemapIndex,
  getSitemapRefs,
} from "@/lib/indexnow"

type SitemapStatus =
  | { type: "idle" }
  | { type: "loading" }
  | { type: "success"; count: number }
  | { type: "index"; count: number; subs: number }
  | { type: "error"; message: string }

export function IndexNowForm() {
  const [domain, setDomain] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [sitemapUrl, setSitemapUrl] = useState("")
  const [urlText, setUrlText] = useState("")
  const [engine, setEngine] = useState<Engine>("api.indexnow.org")
  const [sitemapStatus, setSitemapStatus] = useState<SitemapStatus>({ type: "idle" })
  const [results, setResults] = useState<SubmitResult[]>([])
  const [submitting, setSubmitting] = useState(false)

  const urls = parseUrlsFromText(urlText)

  const handleGenKey = () => setApiKey(generateKey())

  const fetchSitemapXml = async (url: string): Promise<string> => {
    const res = await fetch(`/api/sitemap?url=${encodeURIComponent(url)}`)
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error ?? `HTTP ${res.status}`)
    }
    return res.text()
  }

  const handleFetchSitemap = useCallback(async () => {
    if (!sitemapUrl.trim()) return
    setSitemapStatus({ type: "loading" })
    setUrlText("")

    try {
      const xml = await fetchSitemapXml(sitemapUrl.trim())

      if (isSitemapIndex(xml)) {
        const refs = getSitemapRefs(xml)
        setSitemapStatus({ type: "index", count: 0, subs: refs.length })

        let allUrls: string[] = []
        for (const ref of refs) {
          try {
            const subXml = await fetchSitemapXml(ref)
            allUrls = allUrls.concat(parseUrlsFromXml(subXml))
          } catch {
            // skip failed sub-sitemaps
          }
        }
        setUrlText(allUrls.join("\n"))
        setSitemapStatus({ type: "index", count: allUrls.length, subs: refs.length })
      } else {
        const locs = parseUrlsFromXml(xml)
        if (locs.length === 0) throw new Error("No <loc> entries found in sitemap")
        setUrlText(locs.join("\n"))
        setSitemapStatus({ type: "success", count: locs.length })
      }
    } catch (err) {
      setSitemapStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Unknown error",
      })
    }
  }, [sitemapUrl])

  const handleSubmit = useCallback(async () => {
    const normalizedHost = normalizeHost(domain)
    const key = apiKey.trim()

    if (!normalizedHost || !key || urls.length === 0) return
    setSubmitting(true)
    setResults([])

    const BATCH_SIZE = 10_000
    const newResults: SubmitResult[] = []

    for (let i = 0; i < urls.length; i += BATCH_SIZE) {
      const batch = urls.slice(i, i + BATCH_SIZE)
      const batchIndex = Math.floor(i / BATCH_SIZE)

      try {
        const res = await fetch("/api/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            host: normalizedHost,
            key,
            keyLocation: `https://${normalizedHost}/${encodeURIComponent(key)}.txt`,
            urlList: batch,
            engine,
          }),
        })
        const data = await res.json()
        newResults.push({
          batchIndex,
          count: batch.length,
          engine,
          status: data.status,
          statusText: data.statusText,
          ok: data.ok,
          details: data.details,
        })
      } catch (err) {
        newResults.push({
          batchIndex,
          count: batch.length,
          engine,
          status: 0,
          statusText: err instanceof Error ? err.message : "Network error",
          ok: false,
        })
      }

      setResults([...newResults])
    }

    setSubmitting(false)
  }, [domain, apiKey, urls, engine])

  const canSubmit = domain.trim() && apiKey.trim() && urls.length > 0 && !submitting

  return (
    <div className="space-y-6">
      {/* Domain */}
      <div className="space-y-2">
        <Label htmlFor="domain">Domain</Label>
        <Input
          id="domain"
          placeholder="valanor.co"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
        />
      </div>

      {/* API Key */}
      <div className="space-y-2">
        <Label htmlFor="apikey">API Key</Label>
        <div className="flex gap-2">
          <Input
            id="apikey"
            placeholder="32-character hexadecimal key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="font-mono text-xs"
          />
          <Button variant="outline" onClick={handleGenKey} className="shrink-0">
            <RefreshCw className="h-4 w-4" />
            Generate
          </Button>
        </div>
        {apiKey && (
          <p className="text-xs text-muted-foreground">
            Deploy key file to:{" "}
            <code className="font-mono bg-muted px-1 py-0.5 rounded text-[11px]">
              https://{domain || "yourdomain.com"}/{apiKey}.txt
            </code>
          </p>
        )}
      </div>

      {/* Sitemap */}
      <div className="space-y-2">
        <Label htmlFor="sitemap">Sitemap URL</Label>
        <div className="flex gap-2">
          <Input
            id="sitemap"
            placeholder="https://valanor.co/sitemap.xml"
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
          />
          <Button
            variant="outline"
            onClick={handleFetchSitemap}
            disabled={!sitemapUrl.trim() || sitemapStatus.type === "loading"}
            className="shrink-0"
          >
            {sitemapStatus.type === "loading" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Fetch
          </Button>
        </div>

        {sitemapStatus.type === "success" && (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {sitemapStatus.count} URLs loaded
          </Badge>
        )}
        {sitemapStatus.type === "index" && (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {sitemapStatus.count} URLs from {sitemapStatus.subs} sub-sitemaps
          </Badge>
        )}
        {sitemapStatus.type === "error" && (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            {sitemapStatus.message}
          </Badge>
        )}
      </div>

      {/* URLs textarea */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="urls">
            URLs to submit
            {urls.length > 0 && (
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                ({urls.length})
              </span>
            )}
          </Label>
          {urlText && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setUrlText("")
                setSitemapStatus({ type: "idle" })
              }}
              className="h-7 text-xs text-muted-foreground"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </Button>
          )}
        </div>
        <Textarea
          id="urls"
          placeholder="Paste URLs here, or fetch from sitemap above (one per line)"
          value={urlText}
          onChange={(e) => setUrlText(e.target.value)}
          className="min-h-[160px] font-mono text-xs leading-relaxed"
        />
      </div>

      <Separator />

      {/* Engine + Submit */}
      <div className="flex gap-2">
        <Select value={engine} onValueChange={(v) => setEngine(v as Engine)}>
          <SelectTrigger className="flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ENGINES.map((e) => (
              <SelectItem key={e.value} value={e.value}>
                {e.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={handleSubmit} disabled={!canSubmit} className="shrink-0">
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Submit {urls.length > 0 ? urls.length : 0} URLs
        </Button>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-2">
          {results.map((r) => (
            <div key={r.batchIndex}>
              <div
                className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm ${
                  r.ok
                    ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950"
                    : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950"
                }`}
              >
                <div className="flex items-center gap-2">
                  {r.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
                  )}
                  <span className="font-mono text-xs text-muted-foreground">
                    Batch {r.batchIndex + 1} · {r.count} URLs → {r.engine}
                  </span>
                </div>
                <span
                  className={`text-xs font-medium ${
                    r.ok
                      ? "text-green-700 dark:text-green-300"
                      : "text-red-700 dark:text-red-300"
                  }`}
                >
                  {r.status} {r.statusText}
                </span>
              </div>
              {r.details && !r.ok && (
                <p className="mt-1 text-xs text-muted-foreground">{r.details}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Key file reminder */}
      {domain && apiKey && (
        <div className="flex gap-2 rounded-md border border-yellow-200 bg-yellow-50 px-3 py-2 text-xs text-yellow-800 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-200">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Before submitting, make sure{" "}
            <code className="font-mono bg-yellow-100 dark:bg-yellow-900 px-1 rounded">
              {apiKey}.txt
            </code>{" "}
            is hosted at the root of <strong>{domain}</strong> and contains only the key.
          </span>
        </div>
      )}
    </div>
  )
}
