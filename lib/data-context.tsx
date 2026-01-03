"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface Grade {
  id: string
  name: string
}

interface Subject {
  id: string
  gradeId: string
  name: string
}

interface Lesson {
  id: string
  subjectId: string
  number: string
}

interface Flashcard {
  id: string
  lessonId: string
  type: "text" | "image" | "mixed"
  front: string
  back: string
  createdAt: string
}

interface UserProgress {
  odId: string
  odUserId: string
  flashcardId: string
  box: number
  nextReview: string
  lastReviewed: string
}

interface Notification {
  textAd: string
  imageAd: string | null
}

interface SiteSettings {
  logo: string | null
  shaparakUrl: string
}

interface MainCategory {
  id: string
  name: string
  icon?: string
}

interface DataContextType {
  grades: Grade[]
  subjects: Subject[]
  lessons: Lesson[]
  flashcards: Flashcard[]
  notification: Notification
  siteSettings: SiteSettings
  mainCategories: MainCategory[]
  addGrade: (name: string) => void
  updateGrade: (id: string, name: string) => void
  deleteGrade: (id: string) => void
  addSubject: (gradeId: string, name: string) => void
  updateSubject: (id: string, name: string) => void
  deleteSubject: (id: string) => void
  addLesson: (subjectId: string, number: string) => void
  updateLesson: (id: string, number: string) => void
  deleteLesson: (id: string) => void
  addFlashcard: (lessonId: string, type: "text" | "image" | "mixed", front: string, back: string) => void
  updateFlashcard: (id: string, front: string, back: string) => void
  deleteFlashcard: (id: string) => void
  getFlashcardsByLesson: (lessonId: string) => Flashcard[]
  getUserProgress: (userId: string) => UserProgress[]
  updateUserProgress: (userId: string, flashcardId: string, correct: boolean) => void
  updateNotification: (notification: Partial<Notification>) => void
  updateSiteSettings: (settings: Partial<SiteSettings>) => void
  getSubjectsByGrade: (gradeId: string) => Subject[]
  getLessonsBySubject: (subjectId: string) => Lesson[]
  addMainCategory: (name: string) => void
  updateMainCategory: (id: string, name: string) => void
  deleteMainCategory: (id: string) => void
  getTodayStudiedCount: (userId: string) => number
  getUnstudiedCount: (userId: string) => number
  getLearnedCount: (userId: string) => number
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [grades, setGrades] = useState<Grade[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [notification, setNotification] = useState<Notification>({ textAd: "", imageAd: null })
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({ logo: null, shaparakUrl: "" })
  const [mainCategories, setMainCategories] = useState<MainCategory[]>([])

  useEffect(() => {
    setGrades(JSON.parse(localStorage.getItem("nyxa_grades") || "[]"))
    setSubjects(JSON.parse(localStorage.getItem("nyxa_subjects") || "[]"))
    setLessons(JSON.parse(localStorage.getItem("nyxa_lessons") || "[]"))
    setFlashcards(JSON.parse(localStorage.getItem("nyxa_flashcards") || "[]"))
    setNotification(JSON.parse(localStorage.getItem("nyxa_notification") || '{"textAd":"","imageAd":null}'))
    setSiteSettings(JSON.parse(localStorage.getItem("nyxa_settings") || '{"logo":null,"shaparakUrl":""}'))
    setMainCategories(JSON.parse(localStorage.getItem("nyxa_main_categories") || "[]"))
  }, [])

  const saveGrades = (newGrades: Grade[]) => {
    setGrades(newGrades)
    localStorage.setItem("nyxa_grades", JSON.stringify(newGrades))
  }

  const saveSubjects = (newSubjects: Subject[]) => {
    setSubjects(newSubjects)
    localStorage.setItem("nyxa_subjects", JSON.stringify(newSubjects))
  }

  const saveLessons = (newLessons: Lesson[]) => {
    setLessons(newLessons)
    localStorage.setItem("nyxa_lessons", JSON.stringify(newLessons))
  }

  const saveFlashcards = (newFlashcards: Flashcard[]) => {
    setFlashcards(newFlashcards)
    localStorage.setItem("nyxa_flashcards", JSON.stringify(newFlashcards))
  }

  const saveMainCategories = (newCategories: MainCategory[]) => {
    setMainCategories(newCategories)
    localStorage.setItem("nyxa_main_categories", JSON.stringify(newCategories))
  }

  const addGrade = (name: string) => {
    const newGrade = { id: Date.now().toString(), name }
    saveGrades([...grades, newGrade])
  }

  const updateGrade = (id: string, name: string) => {
    saveGrades(grades.map((g) => (g.id === id ? { ...g, name } : g)))
  }

  const deleteGrade = (id: string) => {
    saveGrades(grades.filter((g) => g.id !== id))
    const relatedSubjects = subjects.filter((s) => s.gradeId === id)
    relatedSubjects.forEach((s) => deleteSubject(s.id))
  }

  const addSubject = (gradeId: string, name: string) => {
    const newSubject = { id: Date.now().toString(), gradeId, name }
    saveSubjects([...subjects, newSubject])
  }

  const updateSubject = (id: string, name: string) => {
    saveSubjects(subjects.map((s) => (s.id === id ? { ...s, name } : s)))
  }

  const deleteSubject = (id: string) => {
    saveSubjects(subjects.filter((s) => s.id !== id))
    const relatedLessons = lessons.filter((l) => l.subjectId === id)
    relatedLessons.forEach((l) => deleteLesson(l.id))
  }

  const addLesson = (subjectId: string, number: string) => {
    const newLesson = { id: Date.now().toString(), subjectId, number }
    saveLessons([...lessons, newLesson])
  }

  const updateLesson = (id: string, number: string) => {
    saveLessons(lessons.map((l) => (l.id === id ? { ...l, number } : l)))
  }

  const deleteLesson = (id: string) => {
    saveLessons(lessons.filter((l) => l.id !== id))
    saveFlashcards(flashcards.filter((f) => f.lessonId !== id))
  }

  const addFlashcard = (lessonId: string, type: "text" | "image" | "mixed", front: string, back: string) => {
    const newFlashcard = {
      id: Date.now().toString(),
      lessonId,
      type,
      front,
      back,
      createdAt: new Date().toISOString(),
    }
    saveFlashcards([...flashcards, newFlashcard])
  }

  const updateFlashcard = (id: string, front: string, back: string) => {
    saveFlashcards(flashcards.map((f) => (f.id === id ? { ...f, front, back } : f)))
  }

  const deleteFlashcard = (id: string) => {
    saveFlashcards(flashcards.filter((f) => f.id !== id))
  }

  const getFlashcardsByLesson = (lessonId: string) => {
    return flashcards.filter((f) => f.lessonId === lessonId)
  }

  const getUserProgress = (userId: string): UserProgress[] => {
    return JSON.parse(localStorage.getItem(`nyxa_progress_${userId}`) || "[]")
  }

  const updateUserProgress = (userId: string, flashcardId: string, correct: boolean) => {
    const progress = getUserProgress(userId)
    const existingIndex = progress.findIndex((p) => p.flashcardId === flashcardId)

    const intervals = [1, 2, 4, 8, 16, 32, 64]

    if (existingIndex >= 0) {
      const current = progress[existingIndex]
      const newBox = correct ? Math.min(current.box + 1, 7) : 1
      const daysToAdd = intervals[newBox - 1]
      const nextReview = new Date()
      nextReview.setDate(nextReview.getDate() + daysToAdd)

      progress[existingIndex] = {
        ...current,
        box: newBox,
        nextReview: nextReview.toISOString(),
        lastReviewed: new Date().toISOString(),
      }
    } else {
      const nextReview = new Date()
      nextReview.setDate(nextReview.getDate() + 1)

      progress.push({
        odId: Date.now().toString(),
        odUserId: userId,
        flashcardId,
        box: 1,
        nextReview: nextReview.toISOString(),
        lastReviewed: new Date().toISOString(),
      })
    }

    localStorage.setItem(`nyxa_progress_${userId}`, JSON.stringify(progress))
  }

  const updateNotification = (newNotification: Partial<Notification>) => {
    const updated = { ...notification, ...newNotification }
    setNotification(updated)
    localStorage.setItem("nyxa_notification", JSON.stringify(updated))
  }

  const updateSiteSettings = (settings: Partial<SiteSettings>) => {
    const updated = { ...siteSettings, ...settings }
    setSiteSettings(updated)
    localStorage.setItem("nyxa_settings", JSON.stringify(updated))
  }

  const getSubjectsByGrade = (gradeId: string) => {
    return subjects.filter((s) => s.gradeId === gradeId)
  }

  const getLessonsBySubject = (subjectId: string) => {
    return lessons.filter((l) => l.subjectId === subjectId)
  }

  const addMainCategory = (name: string) => {
    const newCategory = { id: Date.now().toString(), name }
    saveMainCategories([...mainCategories, newCategory])
  }

  const updateMainCategory = (id: string, name: string) => {
    saveMainCategories(mainCategories.map((c) => (c.id === id ? { ...c, name } : c)))
  }

  const deleteMainCategory = (id: string) => {
    saveMainCategories(mainCategories.filter((c) => c.id !== id))
  }

  const getTodayStudiedCount = (userId: string): number => {
    const progress = getUserProgress(userId)
    const today = new Date().toISOString().split("T")[0]

    return progress.filter((p) => {
      const reviewedDate = new Date(p.lastReviewed).toISOString().split("T")[0]
      return reviewedDate === today
    }).length
  }

  const getUnstudiedCount = (userId: string): number => {
    const progress = getUserProgress(userId)
    const studiedCardIds = new Set(progress.map((p) => p.flashcardId))

    // Count flashcards that have never been studied
    return flashcards.filter((f) => !studiedCardIds.has(f.id)).length
  }

  const getLearnedCount = (userId: string): number => {
    const progress = getUserProgress(userId)
    // Cards in box 5 or higher are considered "learned"
    return progress.filter((p) => p.box >= 5).length
  }

  return (
    <DataContext.Provider
      value={{
        grades,
        subjects,
        lessons,
        flashcards,
        notification,
        siteSettings,
        mainCategories,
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
        updateFlashcard,
        deleteFlashcard,
        getFlashcardsByLesson,
        getUserProgress,
        updateUserProgress,
        updateNotification,
        updateSiteSettings,
        getSubjectsByGrade,
        getLessonsBySubject,
        addMainCategory,
        updateMainCategory,
        deleteMainCategory,
        getTodayStudiedCount,
        getUnstudiedCount,
        getLearnedCount,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
