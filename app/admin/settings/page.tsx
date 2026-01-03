"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import AdminLayout from "@/components/admin/admin-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Lock, Bell, ImageIcon, LinkIcon, Edit, Trash2 } from "lucide-react"

export default function SettingsPage() {
  const { updatePassword } = useAuth()
  const { notification, siteSettings, updateNotification, updateSiteSettings } = useData()

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmNewPassword, setConfirmNewPassword] = useState("")
  const [passwordMessage, setPasswordMessage] = useState("")

  const [textAd, setTextAd] = useState(notification.textAd)
  const [shaparakUrl, setShaparakUrl] = useState(siteSettings.shaparakUrl)

  const [isEditingTextAd, setIsEditingTextAd] = useState(!notification.textAd)
  const [isEditingShaparakUrl, setIsEditingShaparakUrl] = useState(!siteSettings.shaparakUrl)

  const logoInputRef = useRef<HTMLInputElement>(null)
  const imageAdInputRef = useRef<HTMLInputElement>(null)

  const handlePasswordChange = async () => {
    if (newPassword !== confirmNewPassword) {
      setPasswordMessage("رمز عبور جدید و تکرار آن مطابقت ندارند")
      return
    }

    const result = await updatePassword(currentPassword, newPassword)
    setPasswordMessage(result.message)

    if (result.success) {
      setCurrentPassword("")
      setNewPassword("")
      setConfirmNewPassword("")
    }
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        updateSiteSettings({ logo: reader.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleImageAdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        updateNotification({ imageAd: reader.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveTextAd = () => {
    updateNotification({ textAd })
    setIsEditingTextAd(false)
  }

  const handleDeleteTextAd = () => {
    setTextAd("")
    updateNotification({ textAd: "" })
    setIsEditingTextAd(true)
  }

  const handleDeleteImageAd = () => {
    updateNotification({ imageAd: null })
  }

  const handleDeleteLogo = () => {
    updateSiteSettings({ logo: null })
  }

  const handleSaveShaparakUrl = () => {
    updateSiteSettings({ shaparakUrl })
    setIsEditingShaparakUrl(false)
  }

  return (
    <AdminLayout>
      <div className="p-6 grid gap-6 md:grid-cols-2">
        {/* Change Password */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock size={20} />
              تغییر رمز عبور
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="password"
              placeholder="رمز عبور فعلی"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              type="password"
              placeholder="رمز عبور جدید"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              type="password"
              placeholder="تکرار رمز عبور جدید"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
            {passwordMessage && (
              <p className={`text-sm ${passwordMessage.includes("موفقیت") ? "text-green-600" : "text-destructive"}`}>
                {passwordMessage}
              </p>
            )}
            <Button onClick={handlePasswordChange} className="w-full">
              ذخیره
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell size={20} />
              نوتیفیکیشن
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">آگهی متنی</label>
              {isEditingTextAd ? (
                <>
                  <Textarea
                    placeholder="متن تبلیغاتی را وارد کنید..."
                    value={textAd}
                    onChange={(e) => setTextAd(e.target.value)}
                    rows={3}
                  />
                  <div className="flex gap-2 mt-2">
                    <Button onClick={handleSaveTextAd} size="sm">
                      ذخیره
                    </Button>
                    {notification.textAd && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setTextAd(notification.textAd)
                          setIsEditingTextAd(false)
                        }}
                      >
                        انصراف
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm mb-2">{notification.textAd}</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setIsEditingTextAd(true)}>
                      <Edit size={14} className="ml-1" />
                      اصلاح
                    </Button>
                    <Button variant="destructive" size="sm" onClick={handleDeleteTextAd}>
                      <Trash2 size={14} className="ml-1" />
                      حذف
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-2 block">عکس تبلیغاتی</label>
              <input type="file" accept="image/*" ref={imageAdInputRef} onChange={handleImageAdUpload} hidden />
              {notification.imageAd ? (
                <div className="space-y-2">
                  <img
                    src={notification.imageAd || "/placeholder.svg"}
                    alt="تبلیغات"
                    className="w-full h-32 object-cover rounded"
                  />
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => imageAdInputRef.current?.click()}>
                      <Edit size={14} className="ml-1" />
                      جایگزینی
                    </Button>
                    <Button variant="destructive" size="sm" onClick={handleDeleteImageAd}>
                      <Trash2 size={14} className="ml-1" />
                      حذف
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="outline" onClick={() => imageAdInputRef.current?.click()}>
                  آپلود عکس تبلیغاتی
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon size={20} />
              انتخاب لوگو
            </CardTitle>
          </CardHeader>
          <CardContent>
            <input type="file" accept="image/*" ref={logoInputRef} onChange={handleLogoUpload} hidden />
            {siteSettings.logo ? (
              <div className="space-y-4">
                <img
                  src={siteSettings.logo || "/placeholder.svg"}
                  alt="لوگو"
                  className="w-24 h-24 object-cover rounded-full mx-auto"
                />
                <div className="flex gap-2 justify-center">
                  <Button variant="outline" size="sm" onClick={() => logoInputRef.current?.click()}>
                    <Edit size={14} className="ml-1" />
                    جایگزینی
                  </Button>
                  <Button variant="destructive" size="sm" onClick={handleDeleteLogo}>
                    <Trash2 size={14} className="ml-1" />
                    حذف
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" onClick={() => logoInputRef.current?.click()} className="w-full">
                انتخاب لوگو از کامپیوتر
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LinkIcon size={20} />
              آدرس سایت شاپرک
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isEditingShaparakUrl ? (
              <>
                <Input
                  placeholder="لینک اختصاصی شاپرک را وارد کنید..."
                  value={shaparakUrl}
                  onChange={(e) => setShaparakUrl(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button onClick={handleSaveShaparakUrl} className="flex-1">
                    ذخیره
                  </Button>
                  {siteSettings.shaparakUrl && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShaparakUrl(siteSettings.shaparakUrl)
                        setIsEditingShaparakUrl(false)
                      }}
                      className="flex-1"
                    >
                      انصراف
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm mb-2 break-all">{siteSettings.shaparakUrl}</p>
                <Button variant="outline" size="sm" onClick={() => setIsEditingShaparakUrl(true)}>
                  <Edit size={14} className="ml-1" />
                  اصلاح
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
