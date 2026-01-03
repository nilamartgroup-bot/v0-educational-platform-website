"use client"

import { useState, useEffect } from "react"
import AdminLayout from "@/components/admin/admin-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Edit, Trash2, UserX, UserCheck, Gift, Ban, Download, Search } from "lucide-react"
import * as XLSX from "xlsx"

interface User {
  id: string
  mobile: string
  firstName: string
  lastName: string
  nationalCode: string
  password: string
  isAdmin: boolean
  isFree: boolean
  isActive: boolean
  createdAt: string
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    const savedUsers = JSON.parse(localStorage.getItem("nyxa_users") || "[]")
    setUsers(savedUsers)
  }

  const saveUsers = (newUsers: User[]) => {
    localStorage.setItem("nyxa_users", JSON.stringify(newUsers))
    setUsers(newUsers)
  }

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers((prev) => (prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]))
  }

  const handleEdit = () => {
    if (selectedUsers.length === 1) {
      const user = users.find((u) => u.id === selectedUsers[0])
      if (user) setEditingUser(user)
    }
  }

  const handleSaveEdit = () => {
    if (editingUser) {
      saveUsers(users.map((u) => (u.id === editingUser.id ? editingUser : u)))
      setEditingUser(null)
      setSelectedUsers([])
    }
  }

  const handleDelete = () => {
    if (confirm("آیا از حذف کاربران انتخاب شده مطمئن هستید؟")) {
      saveUsers(users.filter((u) => !selectedUsers.includes(u.id)))
      setSelectedUsers([])
    }
  }

  const handleToggleFree = () => {
    saveUsers(users.map((u) => (selectedUsers.includes(u.id) ? { ...u, isFree: !u.isFree } : u)))
    setSelectedUsers([])
  }

  const handleToggleActive = () => {
    saveUsers(users.map((u) => (selectedUsers.includes(u.id) ? { ...u, isActive: !u.isActive } : u)))
    setSelectedUsers([])
  }

  const handleExportExcel = () => {
    const data = users.map((u) => ({
      نام: u.firstName,
      "نام خانوادگی": u.lastName,
      "کد ملی": u.nationalCode,
      "شماره موبایل": u.mobile,
      وضعیت: u.isActive ? "فعال" : "غیرفعال",
      "عضویت رایگان": u.isFree ? "بله" : "خیر",
      "تاریخ ثبت نام": new Date(u.createdAt).toLocaleDateString("fa-IR"),
    }))

    const ws = XLSX.utils.json_to_sheet(data)

    // Set column widths
    ws["!cols"] = [{ wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 10 }, { wch: 15 }, { wch: 15 }]

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "کاربران")

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" })
    const blob = new Blob([wbout], { type: "application/octet-stream" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "users.xlsx"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const filteredUsers = users.filter((user) => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    return (
      user.firstName.toLowerCase().includes(term) ||
      user.lastName.toLowerCase().includes(term) ||
      user.nationalCode.includes(term) ||
      user.mobile.includes(term)
    )
  })

  const selectedUsersData = users.filter((u) => selectedUsers.includes(u.id))
  const allSelectedAreFree = selectedUsersData.every((u) => u.isFree)
  const allSelectedAreActive = selectedUsersData.every((u) => u.isActive)

  return (
    <AdminLayout>
      <div className="p-6">
        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Button variant="outline" onClick={handleEdit} disabled={selectedUsers.length !== 1}>
            <Edit size={16} className="ml-2" />
            اصلاح
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={selectedUsers.length === 0}>
            <Trash2 size={16} className="ml-2" />
            حذف
          </Button>
          <Button
            variant="outline"
            className={`bg-transparent ${allSelectedAreFree ? "text-orange-600" : "text-green-600"}`}
            onClick={handleToggleFree}
            disabled={selectedUsers.length === 0}
          >
            {allSelectedAreFree ? <Ban size={16} className="ml-2" /> : <Gift size={16} className="ml-2" />}
            {allSelectedAreFree ? "لغو رایگان" : "رایگان"}
          </Button>
          <Button
            variant="outline"
            className={`bg-transparent ${allSelectedAreActive ? "" : "text-green-600"}`}
            onClick={handleToggleActive}
            disabled={selectedUsers.length === 0}
          >
            {allSelectedAreActive ? <UserX size={16} className="ml-2" /> : <UserCheck size={16} className="ml-2" />}
            {allSelectedAreActive ? "غیر فعال" : "فعال کردن"}
          </Button>
          <Button variant="secondary" onClick={handleExportExcel}>
            <Download size={16} className="ml-2" />
            خروجی به اکسل
          </Button>
        </div>

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle>لیست کاربران</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="relative">
                <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="جستجو بر اساس نام، نام خانوادگی، کد ملی یا شماره موبایل..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-right">انتخاب</th>
                    <th className="p-3 text-right">نام</th>
                    <th className="p-3 text-right">نام خانوادگی</th>
                    <th className="p-3 text-right">کد ملی</th>
                    <th className="p-3 text-right">شماره موبایل</th>
                    <th className="p-3 text-right">وضعیت</th>
                    <th className="p-3 text-right">رایگان</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-muted/30">
                      <td className="p-3">
                        <Checkbox
                          checked={selectedUsers.includes(user.id)}
                          onCheckedChange={() => toggleUserSelection(user.id)}
                        />
                      </td>
                      <td className="p-3">{user.firstName}</td>
                      <td className="p-3">{user.lastName}</td>
                      <td className="p-3">{user.nationalCode}</td>
                      <td className="p-3">{user.mobile}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-1 rounded text-xs ${user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                        >
                          {user.isActive ? "فعال" : "غیرفعال"}
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-1 rounded text-xs ${user.isFree ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"}`}
                        >
                          {user.isFree ? "بله" : "خیر"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">
                        {searchTerm ? "کاربری با این مشخصات یافت نشد" : "هیچ کاربری ثبت نام نکرده است"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Edit Modal */}
        {editingUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>ویرایش کاربر</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="نام"
                  value={editingUser.firstName}
                  onChange={(e) => setEditingUser({ ...editingUser, firstName: e.target.value })}
                />
                <Input
                  placeholder="نام خانوادگی"
                  value={editingUser.lastName}
                  onChange={(e) => setEditingUser({ ...editingUser, lastName: e.target.value })}
                />
                <Input
                  placeholder="کد ملی"
                  value={editingUser.nationalCode}
                  onChange={(e) => setEditingUser({ ...editingUser, nationalCode: e.target.value })}
                />
                <Input
                  placeholder="شماره موبایل"
                  value={editingUser.mobile}
                  onChange={(e) => setEditingUser({ ...editingUser, mobile: e.target.value })}
                />
                <div className="flex gap-2">
                  <Button onClick={handleSaveEdit} className="flex-1">
                    ذخیره
                  </Button>
                  <Button variant="outline" onClick={() => setEditingUser(null)} className="flex-1">
                    انصراف
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
