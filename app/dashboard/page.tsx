"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import UserLayout from "@/components/user/user-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, BarChart3, TrendingUp, Calendar, CheckCircle, Clock } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const { user, isLoading } = useAuth()
  const { getUserProgress, flashcards, getTodayStudiedCount, getUnstudiedCount, getLearnedCount } = useData()
  const router = useRouter()

  const [stats, setStats] = useState({
    totalCards: 0,
    learnedCards: 0,
    unstudiedCards: 0,
    todayStudied: 0,
    reviewToday: 0,
    streak: 0,
    boxStats: [0, 0, 0, 0, 0, 0, 0],
  })

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (user && !user.isAdmin) {
      const progress = getUserProgress(user.id)
      const today = new Date().toISOString().split("T")[0]

      const reviewToday = progress.filter((p) => {
        const reviewDate = new Date(p.nextReview).toISOString().split("T")[0]
        return reviewDate <= today
      }).length

      const boxStats = [0, 0, 0, 0, 0, 0, 0]
      progress.forEach((p) => {
        if (p.box >= 1 && p.box <= 7) {
          boxStats[p.box - 1]++
        }
      })

      setStats({
        totalCards: flashcards.length,
        learnedCards: getLearnedCount(user.id),
        unstudiedCards: getUnstudiedCount(user.id),
        todayStudied: getTodayStudiedCount(user.id),
        reviewToday,
        streak: calculateStreak(progress),
        boxStats,
      })
    }
  }, [user, getUserProgress, flashcards, getTodayStudiedCount, getUnstudiedCount, getLearnedCount])

  const calculateStreak = (progress: { lastReviewed: string }[]) => {
    if (progress.length === 0) return 0

    const dates = progress.map((p) => new Date(p.lastReviewed).toDateString())
    const uniqueDates = [...new Set(dates)].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

    let streak = 0
    const today = new Date()

    for (let i = 0; i < uniqueDates.length; i++) {
      const expectedDate = new Date(today)
      expectedDate.setDate(expectedDate.getDate() - i)

      if (new Date(uniqueDates[i]).toDateString() === expectedDate.toDateString()) {
        streak++
      } else {
        break
      }
    }

    return streak
  }

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  const leitnerColors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-500",
    "bg-blue-500",
    "bg-indigo-500",
    "bg-purple-500",
  ]

  return (
    <UserLayout>
      <div className="p-6 space-y-6">
        {/* Welcome */}
        <div className="text-center mb-4">
          <h1 className="text-2xl font-bold text-foreground">
            خوش آمدید، {user.firstName} {user.lastName}
          </h1>
          <p className="text-muted-foreground mt-2">داشبورد یادگیری شما</p>
        </div>

        <div className="flex justify-center mb-6">
          <Link href="/dashboard/flashcards">
            <Button size="lg" className="gap-3 text-lg px-8 py-6">
              <BookOpen size={24} />
              فلش کارتهای دروس تحصیلی
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <BookOpen className="w-8 h-8 mx-auto text-primary mb-2" />
              <p className="text-2xl font-bold">{stats.totalCards}</p>
              <p className="text-sm text-muted-foreground">کل کارت‌ها</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto text-green-500 mb-2" />
              <p className="text-2xl font-bold">{stats.learnedCards}</p>
              <p className="text-sm text-muted-foreground">یادگرفته شده</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Clock className="w-8 h-8 mx-auto text-yellow-500 mb-2" />
              <p className="text-2xl font-bold">{stats.unstudiedCards}</p>
              <p className="text-sm text-muted-foreground">مطالعه نشده</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
              <p className="text-2xl font-bold">{stats.todayStudied}</p>
              <p className="text-sm text-muted-foreground">مرور شده امروز</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Calendar className="w-8 h-8 mx-auto text-blue-500 mb-2" />
              <p className="text-2xl font-bold">{stats.reviewToday}</p>
              <p className="text-sm text-muted-foreground">نیاز به مرور</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <BarChart3 className="w-8 h-8 mx-auto text-orange-500 mb-2" />
              <p className="text-2xl font-bold">{stats.streak}</p>
              <p className="text-sm text-muted-foreground">روز متوالی</p>
            </CardContent>
          </Card>
        </div>

        {/* Leitner Box Visualization */}
        <Card>
          <CardHeader>
            <CardTitle>جعبه لایتنر شما</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {stats.boxStats.map((count, index) => (
                <div key={index} className="text-center">
                  <div
                    className={`${leitnerColors[index]} text-white rounded-lg p-4 mb-2 aspect-square flex items-center justify-center`}
                  >
                    <span className="text-xl font-bold">{count}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">جعبه {index + 1}</p>
                  <p className="text-xs text-muted-foreground">
                    {index === 0 && "روز ۱"}
                    {index === 1 && "روز ۲"}
                    {index === 2 && "روز ۴"}
                    {index === 3 && "روز ۸"}
                    {index === 4 && "روز ۱۶"}
                    {index === 5 && "روز ۳۲"}
                    {index === 6 && "روز ۶۴"}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </UserLayout>
  )
}
