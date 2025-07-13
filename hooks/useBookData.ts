import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createSupabaseClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import type { Book, Highlight, AIInsight } from "@/types/book"

export function useBookData(bookId: string) {
  const [user, setUser] = useState<User | null>(null)
  const [book, setBook] = useState<Book | null>(null)
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createSupabaseClient()

  const fetchBookData = async (bookId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()

      if (!session?.access_token) {
        throw new Error("No authentication token available")
      }

      // Fetch book details
      const bookResponse = await fetch(`http://localhost:8000/book/details?book_id=${bookId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!bookResponse.ok) {
        if (bookResponse.status === 404) {
          throw new Error("Book not found")
        }
        throw new Error(`HTTP error! status: ${bookResponse.status}`)
      }

      const bookData = await bookResponse.json()
      setBook(bookData)

      // Fetch highlights
      const highlightsResponse = await fetch(`http://localhost:8000/book/highlights?book_id=${bookId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      })

      if (highlightsResponse.ok) {
        const highlightsData = await highlightsResponse.json()
        setHighlights(highlightsData)
      } else {
        setHighlights([])
      }

      // Fetch AI insights
      const insightsResponse = await fetch(`http://localhost:8000/book/insights?book_id=${bookId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      })

      if (insightsResponse.ok) {
        const insightsData = await insightsResponse.json()
        setAiInsights(insightsData)
      } else {
        setAiInsights([])
      }

    } catch (error) {
      console.error("Error fetching book data:", error)
      if (error instanceof Error && error.message === "Book not found") {
        // Book not found - handled by UI
      } else {
        console.error("Unexpected error:", error)
      }
    } finally {
      setLoading(false)
    }
  }

  const addHighlight = async (text: string) => {
    if (!text.trim()) return
    const highlight: Highlight = {
      id: Date.now().toString(),
      book_id: bookId,
      text: text,
      date_created: new Date().toISOString().split("T")[0],
      color: "yellow",
      parent_id: null,
      child_ids: [],
    }
    setHighlights((prev) => [highlight, ...prev])
  }

  const generateAIInsights = async () => {
    // Simulate AI generation
    await new Promise((resolve) => setTimeout(resolve, 2000))
    
    const newInsight: AIInsight = {
      id: Date.now().toString(),
      title: "Summary",
      content: "Based on your highlights, this book focuses on building better habits through small, consistent changes and identity transformation.",
      date_generated: new Date().toISOString().split("T")[0],
    }

    setAiInsights((prev) => [...prev, newInsight])
  }

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }
      setUser(user)
      await fetchBookData(bookId)
    }

    getUser()
  }, [bookId, router, supabase.auth])

  return {
    user,
    book,
    highlights,
    aiInsights,
    loading,
    addHighlight,
    generateAIInsights,
  }
} 