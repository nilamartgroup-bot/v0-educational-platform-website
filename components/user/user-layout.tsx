"use client"

import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Home, ArrowRight, LogOut } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

interface UserLayoutProps {
  children: ReactNode
}

export default function UserLayout({ children }: UserLayoutProps) {
  const router = useRouter()
  const { logout } = useAuth()

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-1">
                <Home size={16} />
                صفحه اصلی
              </Button>
            </Link>
            <Button variant="ghost" size="sm" className="gap-1" onClick={() => router.back()}>
              <ArrowRight size={16} />
              بازگشت
            </Button>
          </div>

          <Button variant="destructive" size="sm" className="gap-1" onClick={handleLogout}>
            <LogOut size={16} />
            خروج
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto">{children}</main>
    </div>
  )
}
