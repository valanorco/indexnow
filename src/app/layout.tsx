import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "IndexNow Submitter",
  description: "Submit URLs to search engines via IndexNow protocol",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
