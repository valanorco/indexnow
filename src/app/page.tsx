import { IndexNowForm } from "@/components/indexnow-form"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="fixed right-4 top-4 z-50">
        <iframe
          src="https://ghbtns.com/github-btn.html?user=valanorco&repo=indexnow&type=star&count=true"
          frameBorder="0"
          scrolling="0"
          width="150"
          height="20"
          title="GitHub"
        />
      </div>
      <a
        href="https://valanor.co"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 right-4 z-50 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        valanor.co
      </a>
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">IndexNow Submitter</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Fetch your sitemap and notify search engines of updated URLs instantly.
          </p>
        </div>
        <IndexNowForm />
      </div>
    </main>
  )
}
