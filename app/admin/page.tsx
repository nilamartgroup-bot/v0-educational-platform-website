"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import AdminLayout from "@/components/admin/admin-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Settings, Users, FolderPlus, BookOpen, Edit, Trash2, X } from "lucide-react"
import Link from "next/link"

export default function AdminPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const { mainCategories, addMainCategory, updateMainCategory, deleteMainCategory } = useData()

  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState("")
  const [editingCategory, setEditingCategory] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    if (!isLoading && (!user || !user.isAdmin)) {
      router.push("/")
    }
  }, [user, isLoading, router])

  if (isLoading || !user?.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  const handleCreateCategory = () => {
    if (newCategoryName.trim()) {
      addMainCategory(newCategoryName.trim())
      setNewCategoryName("")
      setShowCategoryModal(false)
    }
  }

  const handleEditCategory = () => {
    if (editingCategory && editingCategory.name.trim()) {
      updateMainCategory(editingCategory.id, editingCategory.name.trim())
      setEditingCategory(null)
    }
  }

  const handleDeleteCategory = (id: string) => {
    if (confirm("آیا از حذف این دسته‌بندی مطمئن هستید؟")) {
      deleteMainCategory(id)
    }
  }

  return (
    <AdminLayout>
      <div className="p-6">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/settings">
              <Button variant="outline" className="gap-2 bg-transparent">
                <Settings size={18} />
                تنظیمات
              </Button>
            </Link>
            <Link href="/admin/users">
              <Button variant="outline" className="gap-2 bg-transparent">
                <Users size={18} />
                کاربران
              </Button>
            </Link>
            <Button variant="outline" className="gap-2 bg-transparent" onClick={() => setShowCategoryModal(true)}>
              <FolderPlus size={18} />
              ایجاد دسته بندی جدید
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
          <h1 className="text-2xl font-bold text-foreground mb-8">پنل مدیریت NYXA</h1>

          <div className="flex flex-col gap-4 items-center">
            {/* Default flashcard category button */}
            <Link href="/admin/flashcards">
              <Button size="lg" className="gap-3 text-lg px-8 py-6">
                <BookOpen size={24} />
                فلش کارتهای دروس تحصیلی
              </Button>
            </Link>

            {/* Dynamic main categories - each is a separate button like the flashcard one */}
            {mainCategories.map((category) => (
              <div key={category.id} className="flex items-center gap-2">
                <Button size="lg" className="gap-3 text-lg px-8 py-6" variant="secondary">
                  <BookOpen size={24} />
                  {category.name}
                </Button>
                <button
                  onClick={() => setEditingCategory(category)}
                  className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleDeleteCategory(category.id)}
                  className="p-2 text-destructive hover:text-destructive/80 rounded-lg hover:bg-muted"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Create Category Modal */}
        {showCategoryModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">ایجاد دسته‌بندی جدید</h3>
                  <button onClick={() => setShowCategoryModal(false)}>
                    <X size={20} />
                  </button>
                </div>
                <Input
                  placeholder="نام دسته‌بندی را وارد کنید"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="mb-4"
                />
                <div className="flex gap-2">
                  <Button onClick={handleCreateCategory} className="flex-1">
                    ایجاد
                  </Button>
                  <Button variant="outline" onClick={() => setShowCategoryModal(false)} className="flex-1">
                    انصراف
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Edit Category Modal */}
        {editingCategory && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">ویرایش دسته‌بندی</h3>
                  <button onClick={() => setEditingCategory(null)}>
                    <X size={20} />
                  </button>
                </div>
                <Input
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="mb-4"
                />
                <div className="flex gap-2">
                  <Button onClick={handleEditCategory} className="flex-1">
                    ذخیره
                  </Button>
                  <Button variant="outline" onClick={() => setEditingCategory(null)} className="flex-1">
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
