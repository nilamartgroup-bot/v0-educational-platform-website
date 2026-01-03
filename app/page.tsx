"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import LoginForm from "@/components/auth/login-form"
import RegisterForm from "@/components/auth/register-form"
import NotificationPopup from "@/components/notification-popup"

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [isFlipping, setIsFlipping] = useState(false)
  const [showNotification, setShowNotification] = useState(false)
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && user) {
      setShowNotification(true)
    }
  }, [user, isLoading, router])

  const handleNotificationClose = () => {
    setShowNotification(false)
    if (user?.isAdmin) {
      router.push("/admin")
    } else {
      router.push("/dashboard")
    }
  }

  const toggleForm = () => {
    setIsFlipping(true)
    setTimeout(() => {
      setIsLogin(!isLogin)
      setIsFlipping(false)
    }, 400)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  if (showNotification && user) {
    return <NotificationPopup onClose={handleNotificationClose} />
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url('/soft-nature-landscape-with-green-hills-and-blue-sk.jpg')`,
      }}
    >
      <div className="absolute inset-0 bg-white/30 backdrop-blur-sm"></div>

      <div className={`relative z-10 w-full max-w-md ${isFlipping ? (isLogin ? "flip-exit" : "flip-enter") : ""}`}>
        {isLogin ? <LoginForm onToggle={toggleForm} /> : <RegisterForm onToggle={toggleForm} />}
      </div>
    </div>
  )
}
