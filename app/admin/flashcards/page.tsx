"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useData } from "@/lib/data-context"
import AdminLayout from "@/components/admin/admin-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Edit, Trash2, ImageIcon, X } from "lucide-react"

export default function FlashcardsPage() {
  const {
    grades,
    subjects,
    lessons,
    flashcards,
    addGrade,
    updateGrade,
    deleteGrade,
    addSubject,
    updateSubject,
    deleteSubject,
    addLesson,
    updateLesson,
    deleteLesson,
    addFlashcard,
    deleteFlashcard,
    getSubjectsByGrade,
    getLessonsBySubject,
    getFlashcardsByLesson,
  } = useData()

  const [newGrade, setNewGrade] = useState("")
  const [newSubject, setNewSubject] = useState("")
  const [newLesson, setNewLesson] = useState("")
  const [selectedGrade, setSelectedGrade] = useState("")
  const [selectedSubject, setSelectedSubject] = useState("")
  const [selectedLesson, setSelectedLesson] = useState("")

  const [flashcardFrontText, setFlashcardFrontText] = useState("")
  const [flashcardBackText, setFlashcardBackText] = useState("")
  const [flashcardFrontImage, setFlashcardFrontImage] = useState("")
  const [flashcardBackImage, setFlashcardBackImage] = useState("")

  const [editingGrade, setEditingGrade] = useState<{ id: string; name: string } | null>(null)
  const [editingSubject, setEditingSubject] = useState<{ id: string; name: string } | null>(null)
  const [editingLesson, setEditingLesson] = useState<{ id: string; number: string } | null>(null)

  const frontImageRef = useRef<HTMLInputElement>(null)
  const backImageRef = useRef<HTMLInputElement>(null)

  const handleAddGrade = () => {
    if (newGrade.trim()) {
      addGrade(newGrade.trim())
      setNewGrade("")
    }
  }

  const handleAddSubject = () => {
    if (selectedGrade && newSubject.trim()) {
      addSubject(selectedGrade, newSubject.trim())
      setNewSubject("")
    }
  }

  const handleAddLesson = () => {
    if (selectedSubject && newLesson.trim()) {
      addLesson(selectedSubject, newLesson.trim())
      setNewLesson("")
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, side: "front" | "back") => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        if (side === "front") {
          setFlashcardFrontImage(reader.result as string)
        } else {
          setFlashcardBackImage(reader.result as string)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAddFlashcard = () => {
    if (!selectedLesson) return

    const hasFrontContent = flashcardFrontText.trim() || flashcardFrontImage
    const hasBackContent = flashcardBackText.trim() || flashcardBackImage

    if (hasFrontContent && hasBackContent) {
      // Create flashcard with mixed content
      const frontData = JSON.stringify({
        text: flashcardFrontText.trim(),
        image: flashcardFrontImage,
      })
      const backData = JSON.stringify({
        text: flashcardBackText.trim(),
        image: flashcardBackImage,
      })

      addFlashcard(selectedLesson, "mixed", frontData, backData)

      // Clear all fields
      setFlashcardFrontText("")
      setFlashcardBackText("")
      setFlashcardFrontImage("")
      setFlashcardBackImage("")
    }
  }

  const filteredSubjects = selectedGrade ? getSubjectsByGrade(selectedGrade) : []
  const filteredLessons = selectedSubject ? getLessonsBySubject(selectedSubject) : []
  const filteredFlashcards = selectedLesson ? getFlashcardsByLesson(selectedLesson) : []

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold">مدیریت فلش کارت‌ها</h1>

        {/* Grade Management */}
        <Card>
          <CardHeader>
            <CardTitle>مقاطع تحصیلی</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input placeholder="نام مقطع تحصیلی" value={newGrade} onChange={(e) => setNewGrade(e.target.value)} />
              <Button onClick={handleAddGrade}>
                <Plus size={16} className="ml-1" />
                افزودن
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {grades.map((grade) => (
                <div key={grade.id} className="flex items-center gap-1 bg-muted px-3 py-1 rounded-full">
                  <span>{grade.name}</span>
                  <button
                    onClick={() => setEditingGrade(grade)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Edit size={14} />
                  </button>
                  <button onClick={() => deleteGrade(grade.id)} className="text-destructive hover:text-destructive/80">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Subject Management */}
        <Card>
          <CardHeader>
            <CardTitle>دروس</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="انتخاب مقطع" />
                </SelectTrigger>
                <SelectContent>
                  {grades.map((grade) => (
                    <SelectItem key={grade.id} value={grade.id}>
                      {grade.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="نام درس"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                disabled={!selectedGrade}
              />
              <Button onClick={handleAddSubject} disabled={!selectedGrade}>
                <Plus size={16} className="ml-1" />
                افزودن
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {filteredSubjects.map((subject) => (
                <div key={subject.id} className="flex items-center gap-1 bg-muted px-3 py-1 rounded-full">
                  <span>{subject.name}</span>
                  <button
                    onClick={() => setEditingSubject(subject)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => deleteSubject(subject.id)}
                    className="text-destructive hover:text-destructive/80"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Lesson Management */}
        <Card>
          <CardHeader>
            <CardTitle>شماره درس</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="انتخاب درس" />
                </SelectTrigger>
                <SelectContent>
                  {filteredSubjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="شماره درس"
                value={newLesson}
                onChange={(e) => setNewLesson(e.target.value)}
                disabled={!selectedSubject}
              />
              <Button onClick={handleAddLesson} disabled={!selectedSubject}>
                <Plus size={16} className="ml-1" />
                افزودن
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {filteredLessons.map((lesson) => (
                <div key={lesson.id} className="flex items-center gap-1 bg-muted px-3 py-1 rounded-full">
                  <span>درس {lesson.number}</span>
                  <button
                    onClick={() => setEditingLesson(lesson)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => deleteLesson(lesson.id)}
                    className="text-destructive hover:text-destructive/80"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ایجاد فلش کارت</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Select value={selectedLesson} onValueChange={setSelectedLesson}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="انتخاب شماره درس" />
                </SelectTrigger>
                <SelectContent>
                  {filteredLessons.map((lesson) => (
                    <SelectItem key={lesson.id} value={lesson.id}>
                      درس {lesson.number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <p className="text-sm text-muted-foreground">
              می‌توانید برای هر طرف کارت متن، تصویر، یا هر دو را وارد کنید. تصویر اختیاری است.
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Front Card */}
              <div className="space-y-3 p-4 border rounded-lg">
                <h4 className="font-medium">روی کارت (سوال)</h4>
                <Textarea
                  placeholder="متن روی کارت (اختیاری)"
                  value={flashcardFrontText}
                  onChange={(e) => setFlashcardFrontText(e.target.value)}
                  rows={3}
                />
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    ref={frontImageRef}
                    onChange={(e) => handleImageUpload(e, "front")}
                    hidden
                  />
                  <Button variant="outline" onClick={() => frontImageRef.current?.click()} className="w-full gap-2">
                    <ImageIcon size={16} />
                    انتخاب تصویر (اختیاری)
                  </Button>
                  {flashcardFrontImage && (
                    <div className="relative mt-2">
                      <img
                        src={flashcardFrontImage || "/placeholder.svg"}
                        alt="روی کارت"
                        className="w-full h-32 object-cover rounded"
                      />
                      <button
                        onClick={() => setFlashcardFrontImage("")}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Back Card */}
              <div className="space-y-3 p-4 border rounded-lg">
                <h4 className="font-medium">پشت کارت (جواب)</h4>
                <Textarea
                  placeholder="متن پشت کارت (اختیاری)"
                  value={flashcardBackText}
                  onChange={(e) => setFlashcardBackText(e.target.value)}
                  rows={3}
                />
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    ref={backImageRef}
                    onChange={(e) => handleImageUpload(e, "back")}
                    hidden
                  />
                  <Button variant="outline" onClick={() => backImageRef.current?.click()} className="w-full gap-2">
                    <ImageIcon size={16} />
                    انتخاب تصویر (اختیاری)
                  </Button>
                  {flashcardBackImage && (
                    <div className="relative mt-2">
                      <img
                        src={flashcardBackImage || "/placeholder.svg"}
                        alt="پشت کارت"
                        className="w-full h-32 object-cover rounded"
                      />
                      <button
                        onClick={() => setFlashcardBackImage("")}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Button
              onClick={handleAddFlashcard}
              disabled={
                !selectedLesson ||
                (!flashcardFrontText.trim() && !flashcardFrontImage) ||
                (!flashcardBackText.trim() && !flashcardBackImage)
              }
            >
              <Plus size={16} className="ml-1" />
              ایجاد فلش کارت
            </Button>

            {/* Flashcards List */}
            {selectedLesson && filteredFlashcards.length > 0 && (
              <div className="mt-6">
                <h3 className="font-medium mb-3">فلش کارت‌های این درس:</h3>
                <div className="grid gap-2">
                  {filteredFlashcards.map((fc, index) => (
                    <div key={fc.id} className="flex items-center justify-between bg-muted p-3 rounded-lg">
                      <span>
                        فلش کارت {index + 1} - {fc.type === "text" ? "متنی" : fc.type === "image" ? "تصویری" : "ترکیبی"}
                      </span>
                      <button
                        onClick={() => deleteFlashcard(fc.id)}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Modals */}
        {editingGrade && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-80">
              <CardContent className="p-4 space-y-4">
                <Input
                  value={editingGrade.name}
                  onChange={(e) => setEditingGrade({ ...editingGrade, name: e.target.value })}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      updateGrade(editingGrade.id, editingGrade.name)
                      setEditingGrade(null)
                    }}
                    className="flex-1"
                  >
                    ذخیره
                  </Button>
                  <Button variant="outline" onClick={() => setEditingGrade(null)} className="flex-1">
                    انصراف
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {editingSubject && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-80">
              <CardContent className="p-4 space-y-4">
                <Input
                  value={editingSubject.name}
                  onChange={(e) => setEditingSubject({ ...editingSubject, name: e.target.value })}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      updateSubject(editingSubject.id, editingSubject.name)
                      setEditingSubject(null)
                    }}
                    className="flex-1"
                  >
                    ذخیره
                  </Button>
                  <Button variant="outline" onClick={() => setEditingSubject(null)} className="flex-1">
                    انصراف
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {editingLesson && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-80">
              <CardContent className="p-4 space-y-4">
                <Input
                  value={editingLesson.number}
                  onChange={(e) => setEditingLesson({ ...editingLesson, number: e.target.value })}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      updateLesson(editingLesson.id, editingLesson.number)
                      setEditingLesson(null)
                    }}
                    className="flex-1"
                  >
                    ذخیره
                  </Button>
                  <Button variant="outline" onClick={() => setEditingLesson(null)} className="flex-1">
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
