"use client"

import { useEffect } from "react"
import { useData } from "@/lib/data-context"
import { X } from "lucide-react"

interface NotificationPopupProps {
  onClose: () => void
}

export default function NotificationPopup({ onClose }: NotificationPopupProps) {
  const { notification } = useData()

  const hasNotification = notification.textAd || notification.imageAd

  useEffect(() => {
    if (!hasNotification) {
      onClose()
    }
  }, [hasNotification, onClose])

  if (!hasNotification) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] overflow-auto relative">
        <button
          onClick={onClose}
          className="absolute top-3 left-3 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X size={24} />
        </button>

        <div className="p-6 pt-12">
          {notification.imageAd && (
            <img
              src={notification.imageAd || "/placeholder.svg"}
              alt="تبلیغات"
              className="w-full rounded-lg mb-4 object-cover"
            />
          )}
          {notification.textAd && <p className="text-foreground text-center leading-relaxed">{notification.textAd}</p>}
        </div>
      </div>
    </div>
  )
}
