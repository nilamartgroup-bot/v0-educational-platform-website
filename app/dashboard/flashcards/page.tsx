"use client"

import { useState } from "react"
import { useData } from "@/lib/data-context"
import UserLayout from "@/components/user/user-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import LeitnerBox from "@/components/user/leitner-box"

export default function UserFlashcardsPage() {
  const { grades, getSubjectsByGrade, getLessonsBySubject, getFlashcardsByLesson } = useData()

  const [selectedGrade, setSelectedGrade] = useState("")
  const [selectedSubject, setSelectedSubject] = useState("")
  const [selectedLesson, setSelectedLesson] = useState("")
  const [showLeitner, setShowLeitner] = useState(false)

  const subjects = selectedGrade ? getSubjectsByGrade(selectedGrade) : []
  const lessons = selectedSubject ? getLessonsBySubject(selectedSubject) : []
  const flashcards = selectedLesson ? getFlashcardsByLesson(selectedLesson) : []

  const handleGradeChange = (value: string) => {
    setSelectedGrade(value)
    setSelectedSubject("")
    setSelectedLesson("")
    setShowLeitner(false)
  }

  const handleSubjectChange = (value: string) => {
    setSelectedSubject(value)
    setSelectedLesson("")
    setShowLeitner(false)
  }

  const handleLessonChange = (value: string) => {
    setSelectedLesson(value)
    setShowLeitner(false)
  }

  const handleStartLeitner = () => {
    if (flashcards.length > 0) {
      setShowLeitner(true)
    }
  }

  if (showLeitner && selectedLesson) {
    return (
      <UserLayout>
        <LeitnerBox lessonId={selectedLesson} onClose={() => setShowLeitner(false)} />
      </UserLayout>
    )
  }

  return (
    <UserLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold text-center mb-8">فلش کارتهای دروس تحصیلی</h1>

        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-6">
            <div className="grid grid-cols-3 gap-3 mb-6">
              {/* Grade Select */}
              <div>
                <label className="block text-sm font-medium mb-2 text-center">مقطع تحصیلی</label>
                <Select value={selectedGrade} onValueChange={handleGradeChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب کنید" />
                  </SelectTrigger>
                  <SelectContent>
                    {grades.map((grade) => (
                      <SelectItem key={grade.id} value={grade.id}>
                        {grade.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Subject Select */}
              <div>
                <label className="block text-sm font-medium mb-2 text-center">نام درس</label>
                <Select value={selectedSubject} onValueChange={handleSubjectChange} disabled={!selectedGrade}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب کنید" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Lesson Select */}
              <div>
                <label className="block text-sm font-medium mb-2 text-center">شماره درس</label>
                <Select value={selectedLesson} onValueChange={handleLessonChange} disabled={!selectedSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب کنید" />
                  </SelectTrigger>
                  <SelectContent>
                    {lessons.map((lesson) => (
                      <SelectItem key={lesson.id} value={lesson.id}>
                        درس {lesson.number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedLesson && (
              <div className="text-center">
                <p className="text-muted-foreground mb-4">{flashcards.length} فلش کارت موجود است</p>
                <Button onClick={handleStartLeitner} disabled={flashcards.length === 0} size="lg">
                  فلش کارتها
                </Button>
              </div>
            )}

            {selectedLesson && flashcards.length === 0 && (
              <p className="text-center text-muted-foreground">هیچ فلش کارتی برای این درس وجود ندارد</p>
            )}
          </CardContent>
        </Card>
      </div>
    </UserLayout>
  )
}
