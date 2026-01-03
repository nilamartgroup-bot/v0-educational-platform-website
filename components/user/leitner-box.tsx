"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check, X, RotateCcw, ArrowLeft } from "lucide-react"

interface LeitnerBoxProps {
  lessonId: string
  onClose: () => void
}

interface Flashcard {
  id: string
  lessonId: string
  type: "text" | "image" | "mixed"
  front: string
  back: string
  createdAt: string
}

interface MixedContent {
  text: string
  image: string
}

const parseMixedContent = (data: string): MixedContent => {
  try {
    return JSON.parse(data)
  } catch {
    return { text: data, image: "" }
  }
}

export default function LeitnerBox({ lessonId, onClose }: LeitnerBoxProps) {
  const { user } = useAuth()
  const { getFlashcardsByLesson, getUserProgress, updateUserProgress } = useData()

  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [results, setResults] = useState({ correct: 0, incorrect: 0 })

  useEffect(() => {
    const cards = getFlashcardsByLesson(lessonId)
    if (user) {
      const progress = getUserProgress(user.id)
      const today = new Date().toISOString().split("T")[0]

      const cardsToReview = cards.filter((card) => {
        const cardProgress = progress.find((p) => p.flashcardId === card.id)
        if (!cardProgress) return true
        const reviewDate = new Date(cardProgress.nextReview).toISOString().split("T")[0]
        return reviewDate <= today
      })

      setFlashcards(cardsToReview.length > 0 ? cardsToReview : cards)
    } else {
      setFlashcards(cards)
    }
  }, [lessonId, user, getFlashcardsByLesson, getUserProgress])

  const currentCard = flashcards[currentIndex]

  const handleAnswer = (correct: boolean) => {
    if (user && currentCard) {
      updateUserProgress(user.id, currentCard.id, correct)
    }

    setResults((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      incorrect: prev.incorrect + (correct ? 0 : 1),
    }))

    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setIsFlipped(false)
    } else {
      setShowResult(true)
    }
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setIsFlipped(false)
    setShowResult(false)
    setResults({ correct: 0, incorrect: 0 })
  }

  const renderCardContent = (content: string, type: "text" | "image" | "mixed") => {
    if (type === "text") {
      return <p className="text-xl text-center">{content}</p>
    }

    if (type === "image") {
      return <img src={content || "/placeholder.svg"} alt="کارت" className="max-h-full max-w-full object-contain" />
    }

    // Mixed type - show both text and image
    const parsed = parseMixedContent(content)
    return (
      <div className="flex flex-col items-center gap-3 w-full h-full justify-center overflow-auto p-2">
        {parsed.text && <p className="text-lg text-center">{parsed.text}</p>}
        {parsed.image && (
          <img
            src={parsed.image || "/placeholder.svg"}
            alt="کارت"
            className="max-h-32 max-w-full object-contain rounded"
          />
        )}
      </div>
    )
  }

  if (flashcards.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground mb-4">همه کارت‌ها مرور شده‌اند!</p>
        <Button onClick={onClose}>
          <ArrowLeft size={16} className="ml-2" />
          بازگشت
        </Button>
      </div>
    )
  }

  if (showResult) {
    return (
      <div className="p-6 max-w-md mx-auto">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-6">نتیجه مرور</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-green-100 text-green-700 p-4 rounded-lg">
              <p className="text-3xl font-bold">{results.correct}</p>
              <p>صحیح</p>
            </div>
            <div className="bg-red-100 text-red-700 p-4 rounded-lg">
              <p className="text-3xl font-bold">{results.incorrect}</p>
              <p>نادرست</p>
            </div>
          </div>
          <div className="flex gap-2 justify-center">
            <Button onClick={handleRestart} variant="outline">
              <RotateCcw size={16} className="ml-2" />
              شروع مجدد
            </Button>
            <Button onClick={onClose}>
              <ArrowLeft size={16} className="ml-2" />
              بازگشت
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      {/* Progress */}
      <div className="mb-4 text-center">
        <p className="text-muted-foreground">
          کارت {currentIndex + 1} از {flashcards.length}
        </p>
        <div className="w-full bg-muted rounded-full h-2 mt-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="flip-card h-72 mb-6" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={`flip-card-inner relative w-full h-full ${isFlipped ? "flipped" : ""}`}>
          {/* Front */}
          <Card className="flip-card-front absolute inset-0 p-6 flex items-center justify-center cursor-pointer overflow-hidden">
            {currentCard && renderCardContent(currentCard.front, currentCard.type)}
          </Card>

          {/* Back */}
          <Card className="flip-card-back absolute inset-0 p-6 flex items-center justify-center cursor-pointer bg-primary/5 overflow-hidden">
            {currentCard && renderCardContent(currentCard.back, currentCard.type)}
          </Card>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground mb-4">برای دیدن پاسخ کلیک کنید</p>

      {/* Answer Buttons */}
      {isFlipped && (
        <div className="flex gap-4 justify-center">
          <Button
            variant="outline"
            className="flex-1 gap-2 border-red-500 text-red-500 hover:bg-red-50 bg-transparent"
            onClick={() => handleAnswer(false)}
          >
            <X size={20} />
            بلد نبودم
          </Button>
          <Button className="flex-1 gap-2 bg-green-600 hover:bg-green-700" onClick={() => handleAnswer(true)}>
            <Check size={20} />
            بلد بودم
          </Button>
        </div>
      )}
    </div>
  )
}
