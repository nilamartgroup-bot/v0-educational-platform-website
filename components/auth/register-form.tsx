"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Eye, EyeOff } from "lucide-react"

interface RegisterFormProps {
  onToggle: () => void
}

export default function RegisterForm({ onToggle }: RegisterFormProps) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [nationalCode, setNationalCode] = useState("")
  const [mobile, setMobile] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState("")
  const [logoAnimated, setLogoAnimated] = useState(false)

  const { register } = useAuth()
  const { siteSettings } = useData()

  useEffect(() => {
    setLogoAnimated(true)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!firstName || !lastName || !nationalCode || !mobile || !password || !confirmPassword) {
      setError("لطفاً تمام فیلدها را پر کنید")
      return
    }

    if (password !== confirmPassword) {
      setError("رمز عبور و تکرار آن مطابقت ندارند")
      return
    }

    const result = await register({
      firstName,
      lastName,
      nationalCode,
      mobile,
      password,
      rememberMe,
    })

    if (!result.success) {
      setError(result.message)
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
      <p className="text-center text-muted-foreground mb-6">جامع ترین پلتفرم آموزشی</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Row */}
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <label className="absolute -top-3 right-4 bg-white/80 px-2 text-xs text-foreground">نام</label>
            <Input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="border-primary bg-white/50 text-right"
            />
          </div>
          <div className="relative">
            <label className="absolute -top-3 right-4 bg-white/80 px-2 text-xs text-foreground">نام خانوادگی</label>
            <Input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="border-primary bg-white/50 text-right"
            />
          </div>
        </div>

        {/* National Code & Mobile Row */}
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <label className="absolute -top-3 right-4 bg-white/80 px-2 text-xs text-foreground">کد ملی</label>
            <Input
              type="text"
              value={nationalCode}
              onChange={(e) => setNationalCode(e.target.value)}
              className="border-primary bg-white/50 text-right"
            />
          </div>
          <div className="relative">
            <label className="absolute -top-3 right-4 bg-white/80 px-2 text-xs text-foreground">شماره موبایل</label>
            <Input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="border-primary bg-white/50 text-right"
            />
          </div>
        </div>

        {/* Password Row */}
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <label className="absolute -top-3 right-4 bg-white/80 px-2 text-xs text-foreground">رمز عبور</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-primary bg-white/50 text-right pl-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="relative">
            <label className="absolute -top-3 right-4 bg-white/80 px-2 text-xs text-foreground">تکرار رمز عبور</label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="border-primary bg-white/50 text-right pl-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>

        {/* Remember Me */}
        <div className="flex items-center gap-2">
          <Checkbox id="remember-reg" checked={rememberMe} onCheckedChange={(checked) => setRememberMe(!!checked)} />
          <label htmlFor="remember-reg" className="text-sm text-foreground cursor-pointer">
            مرا به خاطر بسپار
          </label>
        </div>

        {error && <p className="text-destructive text-sm text-center">{error}</p>}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button type="submit" size="sm">
            تایید
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-primary bg-transparent"
            onClick={onToggle}
          >
            انصراف
          </Button>
        </div>
      </form>
    </div>
  )
}
