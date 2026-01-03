"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function CategoriesPage() {
  const router = useRouter()

  useEffect(() => {
    router.push("/admin/flashcards")
  }, [router])

  return null
}
