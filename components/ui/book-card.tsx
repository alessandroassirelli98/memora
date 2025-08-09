"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Calendar } from "lucide-react"

interface Book {
  id: string
  title: string
  author: string
  status: "reading" | "completed" | "want-to-read"
  rating?: number
  date_added: string
  date_completed?: string
}

interface BookCardProps {
  book: Book
  onClick: () => void
}

const getStatusColor = (status: Book["status"]) => {
  switch (status) {
    case "completed":
      return "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800"
    case "reading":
      return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800"
    case "want-to-read":
      return "bg-muted text-muted-foreground border-border"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}

const getStatusText = (status: Book["status"]) => {
  switch (status) {
    case "completed":
      return "Read"
    case "reading":
      return "Reading"
    case "want-to-read":
      return "To Read"
    default:
      return status
  }
}

export default function BookCard({ book, onClick }: BookCardProps) {
  return (
    <Card
      className="transition-transform duration-200 hover:scale-105 hover:shadow-lg hover:z-10 cursor-pointer"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-medium text-foreground mb-1 line-clamp-2">{book.title}</CardTitle>
            <p className="text-sm text-muted-foreground">{book.author}</p>
          </div>
          <Badge variant="outline" className={`ml-2 text-xs ${getStatusColor(book.status)}`}>
            {getStatusText(book.status)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center">
            <Calendar className="w-3 h-3 mr-1" />
            {new Date(book.date_added).toLocaleDateString()}
          </div>
          {book.rating && (
            <div className="flex items-center">
              <Star className="w-3 h-3 mr-1 text-yellow-500" />
              {book.rating}/5
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
