import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url")
  if (!url) {
    return NextResponse.json({ error: "Missing url param" }, { status: 400 })
  }

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "IndexNow-Submitter/1.0" },
      next: { revalidate: 0 },
    })
    if (!res.ok) {
      return NextResponse.json(
        { error: `Fetch failed: ${res.status} ${res.statusText}` },
        { status: res.status }
      )
    }
    const xml = await res.text()
    return new NextResponse(xml, {
      headers: { "Content-Type": "application/xml" },
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    )
  }
}
