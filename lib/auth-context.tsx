"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  id: string
  mobile: string
  firstName: string
  lastName: string
  nationalCode: string
  isAdmin: boolean
  isFree: boolean
  isActive: boolean
  createdAt: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (mobile: string, password: string) => Promise<{ success: boolean; message: string }>
  register: (data: RegisterData) => Promise<{ success: boolean; message: string }>
  logout: () => void
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>
  getRememberedCredentials: () => { mobile: string; password: string } | null
}

interface RegisterData {
  firstName: string
  lastName: string
  nationalCode: string
  mobile: string
  password: string
  rememberMe: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem("nyxa_user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (mobile: string, password: string): Promise<{ success: boolean; message: string }> => {
    // Admin login
    if (mobile === "admin" && password === "123456") {
      const adminUser: User = {
        id: "admin",
        mobile: "admin",
        firstName: "مدیر",
        lastName: "سیستم",
        nationalCode: "",
        isAdmin: true,
        isFree: true,
        isActive: true,
        createdAt: new Date().toISOString(),
      }
      setUser(adminUser)
      localStorage.setItem("nyxa_user", JSON.stringify(adminUser))
      return { success: true, message: "ورود موفق" }
    }

    // Regular user login
    const users = JSON.parse(localStorage.getItem("nyxa_users") || "[]")
    const foundUser = users.find((u: User & { password: string }) => u.mobile === mobile && u.password === password)

    if (foundUser) {
      if (!foundUser.isActive) {
        return { success: false, message: "حساب کاربری شما غیرفعال شده است" }
      }
      const { password: _, ...userWithoutPassword } = foundUser
      setUser(userWithoutPassword)
      localStorage.setItem("nyxa_user", JSON.stringify(userWithoutPassword))
      return { success: true, message: "ورود موفق" }
    }

    return { success: false, message: "شماره موبایل یا رمز عبور اشتباه است" }
  }

  const register = async (data: RegisterData): Promise<{ success: boolean; message: string }> => {
    const users = JSON.parse(localStorage.getItem("nyxa_users") || "[]")

    if (users.find((u: User) => u.mobile === data.mobile)) {
      return { success: false, message: "این شماره موبایل قبلاً ثبت شده است" }
    }

    const newUser = {
      id: Date.now().toString(),
      mobile: data.mobile,
      firstName: data.firstName,
      lastName: data.lastName,
      nationalCode: data.nationalCode,
      password: data.password,
      isAdmin: false,
      isFree: false,
      isActive: true,
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    localStorage.setItem("nyxa_users", JSON.stringify(users))

    if (data.rememberMe) {
      localStorage.setItem("nyxa_remember", JSON.stringify({ mobile: data.mobile, password: data.password }))
    }

    const { password: _, ...userWithoutPassword } = newUser
    setUser(userWithoutPassword)
    localStorage.setItem("nyxa_user", JSON.stringify(userWithoutPassword))

    return { success: true, message: "ثبت نام موفق" }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("nyxa_user")
  }

  const updatePassword = async (
    currentPassword: string,
    newPassword: string,
  ): Promise<{ success: boolean; message: string }> => {
    if (!user) return { success: false, message: "کاربر یافت نشد" }

    if (user.isAdmin) {
      const adminPassword = localStorage.getItem("nyxa_admin_password") || "123456"
      if (currentPassword !== adminPassword) {
        return { success: false, message: "رمز عبور فعلی اشتباه است" }
      }
      localStorage.setItem("nyxa_admin_password", newPassword)
      return { success: true, message: "رمز عبور با موفقیت تغییر یافت" }
    }

    const users = JSON.parse(localStorage.getItem("nyxa_users") || "[]")
    const userIndex = users.findIndex((u: User & { password: string }) => u.id === user.id)

    if (userIndex === -1) return { success: false, message: "کاربر یافت نشد" }

    if (users[userIndex].password !== currentPassword) {
      return { success: false, message: "رمز عبور فعلی اشتباه است" }
    }

    users[userIndex].password = newPassword
    localStorage.setItem("nyxa_users", JSON.stringify(users))

    return { success: true, message: "رمز عبور با موفقیت تغییر یافت" }
  }

  const getRememberedCredentials = () => {
    const saved = localStorage.getItem("nyxa_remember")
    return saved ? JSON.parse(saved) : null
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, updatePassword, getRememberedCredentials }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
