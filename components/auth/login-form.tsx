"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Eye, EyeOff } from "lucide-react"

interface LoginFormProps {
  onToggle: () => void
}

export default function LoginForm({ onToggle }: LoginFormProps) {
  const [mobile, setMobile] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState("")
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [userPassword, setUserPassword] = useState("")
  const [logoAnimated, setLogoAnimated] = useState(false)

  const { login, getRememberedCredentials } = useAuth()
  const { siteSettings } = useData()

  useEffect(() => {
    setLogoAnimated(true)
    const remembered = getRememberedCredentials()
    if (remembered) {
      setMobile(remembered.mobile)
      setPassword(remembered.password)
      setRememberMe(true)
    }
  }, [getRememberedCredentials])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const result = await login(mobile, password)
    if (!result.success) {
      setError(result.message)
    } else if (rememberMe) {
      localStorage.setItem("nyxa_remember", JSON.stringify({ mobile, password }))
    }
  }

  const handleForgotPassword = () => {
    const users = JSON.parse(localStorage.getItem("nyxa_users") || "[]")
    const user = users.find((u: { mobile: string }) => u.mobile === mobile)
    if (user) {
      setUserPassword(user.password)
      setShowForgotPassword(true)
    } else {
      setError("کاربری با این شماره موبایل یافت نشد")
    }
  }

  return (
    <div className="glass rounded-2xl p-8 shadow-xl">
      {/* Logo */}
      <div className="flex justify-center mb-6">
        <div
          className={`w-24 h-24 rounded-full border-2 border-primary bg-white/50 flex items-center justify-center overflow-hidden ${logoAnimated ? "logo-bounce" : ""}`}
        >
          {siteSettings.logo ? (
            <img src={siteSettings.logo || "/placeholder.svg"} alt="Logo" className="w-full h-full object-cover" />
          ) : (
            <span className="text-muted-foreground text-xs">لوگو</span>
          )}
        </div>
      </div>

      {/* Site Name */}
      <h1 className="text-3xl font-bold text-center text-foreground mb-2">NYXA</h1>
      <p className="text-center text-muted-foreground mb-8">جامع ترین پلتفرم آموزشی</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Mobile Input */}
        <div className="relative">
          <label className="absolute -top-3 right-4 bg-white/80 px-2 text-sm text-foreground">شماره موبایل</label>
          <Input
            type="text"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="border-primary bg-white/50 text-right"
            placeholder=""
          />
        </div>

        {/* Password Input */}
        <div className="relative">
          <label className="absolute -top-3 right-4 bg-white/80 px-2 text-sm text-foreground">رمز عبور</label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border-primary bg-white/50 text-right pl-10"
              placeholder=""
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox id="remember" checked={rememberMe} onCheckedChange={(checked) => setRememberMe(!!checked)} />
            <label htmlFor="remember" className="text-sm text-foreground cursor-pointer">
              مرا به خاطر بسپار
            </label>
          </div>
          <button type="button" onClick={handleForgotPassword} className="text-sm text-primary hover:underline">
            فراموشی رمز
          </button>
        </div>

        {error && <p className="text-destructive text-sm text-center">{error}</p>}

        {/* Login Button */}
        <Button type="submit" className="w-full">
          ورود
        </Button>
      </form>

      {/* Register Link */}
      <p className="text-center text-muted-foreground mt-6">هنوز ثبت نام نکرده اید؟</p>
      <Button variant="outline" className="w-full mt-2 border-primary bg-transparent" onClick={onToggle}>
        ثبت نام
      </Button>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-80 text-center">
            <div className="border-b pb-2 mb-4">
              <p className="font-medium">رمز عبور شما</p>
            </div>
            <p className="text-lg font-bold text-primary">{userPassword}</p>
            <Button className="mt-4" onClick={() => setShowForgotPassword(false)}>
              بستن
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
