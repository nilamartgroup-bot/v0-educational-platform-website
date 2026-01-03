import type React from "react"
import type { Metadata, Viewport } from "next"
import { Vazirmatn } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { AuthProvider } from "@/lib/auth-context"
import { DataProvider } from "@/lib/data-context"

const vazirmatn = Vazirmatn({ subsets: ["arabic"] })

export const metadata: Metadata = {
  title: "NYXA - جامع ترین پلتفرم آموزشی",
  description: "پلتفرم آموزشی NYXA - یادگیری با فلش کارت و جعبه لایتنر",
    generator: 'v0.app'
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className={`font-sans antialiased select-none`}>
        <AuthProvider>
          <DataProvider>{children}</DataProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
