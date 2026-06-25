import { NextRequest, NextResponse } from "next/server"
import { normalizeHost } from "@/lib/indexnow"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { host, key, keyLocation, urlList, engine } = body

  if (!host || !key || !urlList?.length || !engine) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const normalizedHost = normalizeHost(String(host))
  const normalizedKey = String(key).trim()
  const normalizedKeyLocation =
    typeof keyLocation === "string" && keyLocation.trim().length > 0
      ? keyLocation.trim()
      : `https://${normalizedHost}/${encodeURIComponent(normalizedKey)}.txt`

  const endpoint = `https://${engine}/indexnow`

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: normalizedHost,
        key: normalizedKey,
        keyLocation: normalizedKeyLocation,
        urlList,
      }),
    })

    const text = await res.text()
    const details = text.trim().slice(0, 300)

    return NextResponse.json({
      ok: res.ok,
      status: res.status,
      statusText: res.statusText,
      details: details || undefined,
    })
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    )
  }
}
