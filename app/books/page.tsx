"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BookOpen, Plus, Search, Calendar, CheckCircle } from "lucide-react"
import { createSupabaseClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import BookCard from "@/components/ui/book-card"
import StatsCard from "@/components/ui/stats-card"

interface Book {
  id: string
  title: string
  author: string
  status: "reading" | "completed" | "want-to-read"
  rating?: number
  notes?: string
  date_added: string
  date_completed?: string
}

export default function BooksPage() {
  const [user, setUser] = useState<User | null>(null)
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }
      setUser(user)
      await fetchBooks(user.id)
    }

    getUser()
  }, [router, supabase.auth])

  const fetchBooks = async (userId: string) => {
    try {
      setLoading(true)
      
      // Get the current session to access the JWT token
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        throw new Error("No authentication token available")
      }

      // Call the FastAPI backend instead of querying Supabase directly
      const response = await fetch('http://localhost:8000/books', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const books = await response.json()
      
      // Transform the data to match our Book interface
      const transformedBooks: Book[] = books.map((book: any) => ({
        id: book.id,
        title: book.title,
        author: book.author,
        status: book.status,
        rating: book.rating,
        notes: book.notes,
        date_added: book.date_added,
        date_completed: book.date_completed
      }))

      setBooks(transformedBooks)
    } catch (error) {
      console.error("Error fetching books:", error)
      // You might want to show a toast notification here
    } finally {
      setLoading(false)
    }
  }

  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-medium text-slate-900 mb-1">Library</h1>
            <p className="text-slate-600">{books.length} books</p>
          </div>
          <Button className="mt-4 md:mt-0 bg-slate-900 hover:bg-slate-800">
            <Plus className="w-4 h-4 mr-2" />
            Add Book
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input
            placeholder="Search books..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 border-slate-200"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatsCard
            icon={CheckCircle}
            value={books.filter((b) => b.status === "completed").length}
            label="Completed"
            color="text-green-600"
          />
          <StatsCard
            icon={BookOpen}
            value={books.filter((b) => b.status === "reading").length}
            label="Reading"
            color="text-blue-600"
          />
          <StatsCard
            icon={Calendar}
            value={books.filter((b) => b.status === "want-to-read").length}
            label="To Read"
            color="text-slate-600"
          />
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} onClick={() => router.push(`/books/${book.id}`)} />
          ))}
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-600 mb-2">
              {searchTerm ? "No books found" : "No books yet"}
            </h3>
            <p className="text-slate-500 mb-4">
              {searchTerm ? "Try a different search term" : "Add your first book to get started"}
            </p>
            {!searchTerm && (
              <Button className="bg-slate-900 hover:bg-slate-800">
                <Plus className="w-4 h-4 mr-2" />
                Add Book
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
