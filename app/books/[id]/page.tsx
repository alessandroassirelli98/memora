"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Plus, Search, Quote, Sparkles, Star } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import HighlightCard from "@/components/ui/highlight-card"

interface Book {
  id: string
  title: string
  author: string
  status: "reading" | "completed" | "want-to-read"
  rating?: number
  date_added: string
}

interface Highlight {
  id: string
  book_id: string
  text: string
  note?: string
  page_number?: number
  chapter?: string
  date_created: string
  color: "yellow" | "blue" | "green" | "red" | "purple"
  parent_id?: string | null
  child_ids?: string[]
  type: "general" | "fact" | "reflection" | "data"
}

interface AIInsight {
  id: string
  title: string
  content: string
  date_generated: string
}

export default function BookDetailPage() {
  const params = useParams()
  const router = useRouter()
  const bookId = params.id as string

  const [user, setUser] = useState<User | null>(null)
  const [book, setBook] = useState<Book | null>(null)
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [generatingAI, setGeneratingAI] = useState(false)
  const [newHighlight, setNewHighlight] = useState("")
  const [showAddHighlight, setShowAddHighlight] = useState(false)

  const supabase = createClient()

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
      await fetchBookData(bookId)
    }

    getUser()
  }, [bookId, router, supabase.auth])

  const fetchBookData = async (bookId: string) => {
    try {
      // Get the current session to access the JWT token
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        throw new Error("No authentication token available")
      }

      // Fetch book details from backend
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

      // Fetch highlights for this book using the new /highlights endpoint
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
        // If highlights endpoint doesn't exist yet, use empty array
        setHighlights([])
      }

      // Fetch AI insights for this book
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
        // If insights endpoint doesn't exist yet, use empty array
        setAiInsights([])
      }

    } catch (error) {
      console.error("Error fetching book data:", error)
      // Handle specific errors
      if (error instanceof Error && error.message === "Book not found") {
        // Book not found - this will be handled by the UI
      } else {
        // Other errors - you might want to show a toast notification
        console.error("Unexpected error:", error)
      }
    } finally {
      setLoading(false)
    }
  }

  const generateAIInsights = async () => {
    setGeneratingAI(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const newInsight: AIInsight = {
      id: Date.now().toString(),
      title: "Summary",
      content:
        "Based on your highlights, this book focuses on building better habits through small, consistent changes and identity transformation.",
      date_generated: new Date().toISOString().split("T")[0],
    }

    setAiInsights((prev) => [...prev, newInsight])
    setGeneratingAI(false)
  }

  const addHighlight = async () => {
    if (!newHighlight.trim()) return

    const highlight: Highlight = {
      id: Date.now().toString(),
      book_id: bookId,
      text: newHighlight,
      date_created: new Date().toISOString().split("T")[0],
      color: "yellow",
      type: "general",
      parent_id: null,
      child_ids: [],
    }

    setHighlights((prev) => [highlight, ...prev])
    setNewHighlight("")
    setShowAddHighlight(false)
  }

  const filteredHighlights = highlights.filter((highlight) =>
    highlight.text.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">Book not found</p>
          <Button onClick={() => router.push("/books")} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Library
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <Button variant="ghost" onClick={() => router.push("/books")} className="mb-6 -ml-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Library
        </Button>

        {/* Book Info */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-medium text-slate-900 mb-1">{book.title}</h1>
              <p className="text-slate-600 mb-2">{book.author}</p>
              {book.rating && (
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 mr-1" />
                  <span className="text-sm text-slate-600">{book.rating}/5</span>
                </div>
              )}
            </div>
            <Badge variant="outline" className="text-xs">
              {book.status === "completed" ? "Read" : book.status === "reading" ? "Reading" : "To Read"}
            </Badge>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="highlights" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-slate-100">
            <TabsTrigger value="highlights" className="text-sm">
              Highlights ({highlights.length})
            </TabsTrigger>
            <TabsTrigger value="ai-insights" className="text-sm">
              Insights ({aiInsights.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="highlights" className="space-y-4">
            {/* Search and Add */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search highlights..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-slate-200"
                />
              </div>
              <Button onClick={() => setShowAddHighlight(!showAddHighlight)} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {/* Add Highlight Form */}
            {showAddHighlight && (
              <Card className="border-slate-200">
                <CardContent className="p-4 space-y-3">
                  <Textarea
                    placeholder="Add a highlight..."
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    rows={3}
                    className="border-slate-200"
                  />
                  <div className="flex gap-2">
                    <Button onClick={addHighlight} disabled={!newHighlight.trim()} size="sm">
                      Save
                    </Button>
                    <Button variant="outline" onClick={() => setShowAddHighlight(false)} size="sm">
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Highlights List */}
            <div className="space-y-3">
              {filteredHighlights.map((highlight) => (
                <HighlightCard key={highlight.id} highlight={highlight} />
              ))}

              {filteredHighlights.length === 0 && (
                <div className="text-center py-12">
                  <Quote className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">{searchTerm ? "No highlights found" : "No highlights yet"}</p>
                  {!searchTerm && (
                    <Button onClick={() => setShowAddHighlight(true)} size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Highlight
                    </Button>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="ai-insights" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium text-slate-900">AI Insights</h3>
              <Button onClick={generateAIInsights} disabled={generatingAI} size="sm">
                <Sparkles className="w-4 h-4 mr-2" />
                {generatingAI ? "Generating..." : "Generate"}
              </Button>
            </div>

            {/* Group highlights by parent/child relationships */}
            <div className="space-y-6">
              {/* Find root highlights (no parent_id) */}
              {highlights
                .filter((h) => !h.parent_id)
                .map((parent) => (
                  <div key={parent.id} className="border rounded-lg p-4 bg-slate-50">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge
                        className={
                          parent.type === "general"
                            ? "bg-gray-200 text-gray-800"
                            : parent.type === "fact"
                            ? "bg-blue-200 text-blue-800"
                            : parent.type === "reflection"
                            ? "bg-purple-200 text-purple-800"
                            : parent.type === "data"
                            ? "bg-green-200 text-green-800"
                            : ""
                        }
                      >
                        {parent.type.charAt(0).toUpperCase() + parent.type.slice(1)}
                      </Badge>
                      <span className="text-xs text-slate-500">{new Date(parent.date_created).toLocaleDateString()}</span>
                    </div>
                    <div className="font-medium text-slate-800 mb-1">{parent.text}</div>
                    {parent.note && <div className="text-slate-600 text-sm mb-1">{parent.note}</div>}
                    <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                      {parent.chapter && <span>Chapter: {parent.chapter}</span>}
                      {parent.page_number && <span>Page: {parent.page_number}</span>}
                    </div>
                    {/* Render children if any */}
                    {parent.child_ids && parent.child_ids.length > 0 && (
                      <div className="mt-4 ml-4 border-l-2 border-slate-200 pl-4 space-y-3">
                        {highlights
                          .filter((h) => h.parent_id === parent.id)
                          .map((child) => (
                            <div key={child.id} className="bg-white rounded p-3 border">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge
                                  className={
                                    child.type === "general"
                                      ? "bg-gray-200 text-gray-800"
                                      : child.type === "fact"
                                      ? "bg-blue-200 text-blue-800"
                                      : child.type === "reflection"
                                      ? "bg-purple-200 text-purple-800"
                                      : child.type === "data"
                                      ? "bg-green-200 text-green-800"
                                      : ""
                                  }
                                >
                                  {child.type.charAt(0).toUpperCase() + child.type.slice(1)}
                                </Badge>
                                <span className="text-xs text-slate-500">{new Date(child.date_created).toLocaleDateString()}</span>
                              </div>
                              <div className="font-medium text-slate-800 mb-1">{child.text}</div>
                              {child.note && <div className="text-slate-600 text-sm mb-1">{child.note}</div>}
                              <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                                {child.chapter && <span>Chapter: {child.chapter}</span>}
                                {child.page_number && <span>Page: {child.page_number}</span>}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                ))}

              {/* Render unlinked highlights (orphans) */}
              {highlights
                .filter((h) => h.parent_id && !highlights.some((p) => p.id === h.parent_id))
                .map((orphan) => (
                  <div key={orphan.id} className="border rounded-lg p-4 bg-slate-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge
                        className={
                          orphan.type === "general"
                            ? "bg-gray-200 text-gray-800"
                            : orphan.type === "fact"
                            ? "bg-blue-200 text-blue-800"
                            : orphan.type === "reflection"
                            ? "bg-purple-200 text-purple-800"
                            : orphan.type === "data"
                            ? "bg-green-200 text-green-800"
                            : ""
                        }
                      >
                        {orphan.type.charAt(0).toUpperCase() + orphan.type.slice(1)}
                      </Badge>
                      <span className="text-xs text-slate-500">{new Date(orphan.date_created).toLocaleDateString()}</span>
                    </div>
                    <div className="font-medium text-slate-800 mb-1">{orphan.text}</div>
                    {orphan.note && <div className="text-slate-600 text-sm mb-1">{orphan.note}</div>}
                    <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                      {orphan.chapter && <span>Chapter: {orphan.chapter}</span>}
                      {orphan.page_number && <span>Page: {orphan.page_number}</span>}
                    </div>
                  </div>
                ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
