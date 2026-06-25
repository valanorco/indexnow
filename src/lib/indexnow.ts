export const ENGINES = [
  { label: "IndexNow (all engines)", value: "api.indexnow.org" },
  { label: "Bing", value: "www.bing.com" },
  { label: "Yahoo", value: "search.yahoo.com" },
  { label: "Yandex", value: "yandex.com" },
] as const

export type Engine = (typeof ENGINES)[number]["value"]

export interface SubmitResult {
  batchIndex: number
  count: number
  engine: string
  status: number
  statusText: string
  ok: boolean
  details?: string
}

export function normalizeHost(input: string): string {
  const value = input.trim()
  if (!value) return ""

  try {
    if (/^https?:\/\//i.test(value)) {
      return new URL(value).hostname.toLowerCase()
    }

    return new URL(`https://${value}`).hostname.toLowerCase()
  } catch {
    return value.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase()
  }
}

export function generateKey(): string {
  const arr = new Uint8Array(16)
  crypto.getRandomValues(arr)
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

export function parseUrlsFromText(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("http"))
}

export function parseUrlsFromXml(xml: string): string[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xml, "text/xml")
  return [...doc.querySelectorAll("loc")].map((el) => el.textContent?.trim() ?? "").filter(Boolean)
}

export function isSitemapIndex(xml: string): boolean {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xml, "text/xml")
  return doc.querySelectorAll("sitemap loc").length > 0
}

export function getSitemapRefs(xml: string): string[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xml, "text/xml")
  return [...doc.querySelectorAll("sitemap loc")]
    .map((el) => el.textContent?.trim() ?? "")
    .filter(Boolean)
}
