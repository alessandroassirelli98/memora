import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Star } from "lucide-react"
import { useRouter } from "next/navigation"
import type { Book } from "@/types/book"

interface BookHeaderProps {
  book: Book
}

export function BookHeader({ book }: BookHeaderProps) {
  const router = useRouter()

  return (
    <>
      {/* Header */}
      <Button variant="ghost" onClick={() => router.push("/books")} className="mb-6 -ml-4">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Library
      </Button>

      {/* Book Info */}
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-medium text-foreground mb-1">{book.title}</h1>
            <p className="text-muted-foreground mb-2">{book.author}</p>
            {book.rating && (
              <div className="flex items-center">
                <Star className="w-4 h-4 text-yellow-500 mr-1" />
                <span className="text-sm text-muted-foreground">{book.rating}/5</span>
              </div>
            )}
          </div>
          <Badge variant="outline" className="text-xs">
            {book.status === "completed" ? "Read" : book.status === "reading" ? "Reading" : "To Read"}
          </Badge>
        </div>
      </div>
    </>
  )
} 