"use client"

import { useState, useEffect, useRef } from "react"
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
import { Switch } from "@/components/ui/switch"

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
}

interface AIInsight {
  id: string
  title: string
  content: string
  date_generated: string
}

const COLOR_OPTIONS: Highlight["color"][] = ["yellow", "blue", "green", "red", "purple"];
const COLOR_LABELS: Record<Highlight["color"], string> = {
  yellow: "Yellow",
  blue: "Blue",
  green: "Green",
  red: "Red",
  purple: "Purple",
};
const COLOR_CLASSES: Record<Highlight["color"], string> = {
  yellow: "bg-yellow-400 border-yellow-300",
  blue: "bg-blue-400 border-blue-300",
  green: "bg-green-400 border-green-300",
  red: "bg-red-400 border-red-300",
  purple: "bg-purple-400 border-purple-300",
};
const COLOR_PICKER_OPTIONS: Highlight["color"][] = ["yellow", "blue", "green", "purple"];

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
  const [linkColorToType, setLinkColorToType] = useState(false)
  const [colorTypeMap, setColorTypeMap] = useState<Record<Highlight["color"], string>>({
    yellow: "general",
    blue: "fact",
    green: "data",
    purple: "reflection",
    red: "",
  });
  const [types, setTypes] = useState<string[]>(["General", "Fact", "Reflection", "Data"]);
  const [newType, setNewType] = useState("");
  const [addingType, setAddingType] = useState(false);
  const [typeColorMap, setTypeColorMap] = useState<Record<string, Highlight["color"] | undefined>>({
    General: "yellow",
    Fact: "blue",
    Reflection: "purple",
    Data: "green",
  });
  const [clickedType, setClickedType] = useState<string | null>(null);
  const [showHighlightDetails, setShowHighlightDetails] = useState(true);

  const supabase = createClient()

  // Helper to get type for a highlight color
  const getTypeForColor = (color: Highlight["color"]): string => {
    // Find the type that has this color assigned in settings
    const type = Object.keys(typeColorMap).find(t => typeColorMap[t] === color);
    return type || "";
  }

  // Helper to get badge styling for a highlight color
  const getBadgeStyleForColor = (color: Highlight["color"]) => {
    switch (color) {
      case "yellow":
        return "bg-yellow-200 text-yellow-800 border-yellow-300";
      case "blue":
        return "bg-blue-200 text-blue-800 border-blue-300";
      case "green":
        return "bg-green-200 text-green-800 border-green-300";
      case "purple":
        return "bg-purple-200 text-purple-800 border-purple-300";
      case "red":
        return "bg-red-200 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-600 border-gray-300";
    }
  };

  // Close color picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.color-picker-container')) {
        setClickedType(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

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

  // Add a new type
  const handleAddType = () => {
    const trimmed = newType.trim();
    if (trimmed && !types.includes(trimmed)) {
      setTypes([...types, trimmed]);
      setNewType("");
    }
  };
  // Remove a type
  const handleRemoveType = (type: string) => {
    setTypes(types.filter((t) => t !== type));
    // Also remove the color assignment for this type
    setTypeColorMap((prev) => {
      const newMap = { ...prev };
      delete newMap[type];
      return newMap;
    });
  };

  // Assign color to type
  const handleAssignColor = (type: string, color: Highlight["color"]) => {
    setTypeColorMap((prev) => {
      const newMap = { ...prev };
      
      // Remove this color from any other type that has it
      Object.keys(newMap).forEach((t) => {
        if (newMap[t] === color) {
          newMap[t] = undefined;
        }
      });
      
      // Assign the color to the new type
      newMap[type] = color;
      return newMap;
    });
  };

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
          <TabsList className="grid w-full grid-cols-3 bg-slate-100">
            <TabsTrigger value="highlights" className="text-sm">
              Highlights ({highlights.length})
            </TabsTrigger>
            <TabsTrigger value="ai-insights" className="text-sm">
              Insights ({aiInsights.length})
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-sm">
              Settings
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
                <HighlightCard key={highlight.id} highlight={{ ...highlight, color: highlight.color }} showDetails={showHighlightDetails} />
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
                        className={getBadgeStyleForColor(parent.color)}
                      >
                        {getTypeForColor(parent.color) || "Uncategorized"}
                      </Badge>
                      <span className="text-xs text-slate-500">{new Date(parent.date_created).toLocaleDateString()}</span>
                    </div>
                    <div className="font-medium text-slate-800 mb-1">{parent.text}</div>
                    {parent.note && <div className="text-slate-600 text-sm mb-1">{parent.note}</div>}
                    {showHighlightDetails && (
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                        {parent.chapter && <span>Chapter: {parent.chapter}</span>}
                        {parent.page_number && <span>Page: {parent.page_number}</span>}
                      </div>
                    )}
                    {/* Render children if any */}
                    {parent.child_ids && parent.child_ids.length > 0 && (
                      <div className="mt-4 ml-4 border-l-2 border-slate-200 pl-4 space-y-3">
                        {highlights
                          .filter((h) => h.parent_id === parent.id)
                          .map((child) => (
                            <div key={child.id} className="bg-white rounded p-3 border">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge
                                  className={getBadgeStyleForColor(child.color)}
                                >
                                  {getTypeForColor(child.color) || "Uncategorized"}
                                </Badge>
                                <span className="text-xs text-slate-500">{new Date(child.date_created).toLocaleDateString()}</span>
                              </div>
                              <div className="font-medium text-slate-800 mb-1">{child.text}</div>
                              {child.note && <div className="text-slate-600 text-sm mb-1">{child.note}</div>}
                              {showHighlightDetails && (
                                <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                                  {child.chapter && <span>Chapter: {child.chapter}</span>}
                                  {child.page_number && <span>Page: {child.page_number}</span>}
                                </div>
                              )}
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
                        className={getBadgeStyleForColor(orphan.color)}
                      >
                        {getTypeForColor(orphan.color) || "Uncategorized"}
                      </Badge>
                      <span className="text-xs text-slate-500">{new Date(orphan.date_created).toLocaleDateString()}</span>
                    </div>
                    <div className="font-medium text-slate-800 mb-1">{orphan.text}</div>
                    {orphan.note && <div className="text-slate-600 text-sm mb-1">{orphan.note}</div>}
                    {showHighlightDetails && (
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                        {orphan.chapter && <span>Chapter: {orphan.chapter}</span>}
                        {orphan.page_number && <span>Page: {orphan.page_number}</span>}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <div className="max-w-lg mx-auto space-y-6">
              {/* Highlight Types Section */}
              <div className="bg-card rounded-xl shadow p-6">
                <h3 className="font-semibold text-lg mb-4">Highlight Types</h3>
                <div className="flex flex-wrap gap-3 items-center mb-4">
                  {types.map((type) => {
                    const assignedColor = typeColorMap[type];
                    const isClicked = clickedType === type;
                    return (
                      <div
                        key={type}
                        className="relative color-picker-container"
                        onClick={() => setClickedType(isClicked ? null : type)}
                      >
                        <Badge
                          className={`px-3 py-1 text-xs font-medium flex items-center gap-2 transition-colors border ${
                            assignedColor === "yellow" 
                              ? "bg-yellow-200 text-yellow-800 border-yellow-300"
                              : assignedColor === "blue"
                                ? "bg-blue-200 text-blue-800 border-blue-300"
                                : assignedColor === "green"
                                  ? "bg-green-200 text-green-800 border-green-300"
                                  : assignedColor === "purple"
                                    ? "bg-purple-200 text-purple-800 border-purple-300"
                                    : assignedColor === "red"
                                      ? "bg-red-200 text-red-800 border-red-300"
                                      : "bg-muted text-muted-foreground"
                          }`}
                          style={{ cursor: 'pointer' }}
                        >
                          {type}
                          <button
                            type="button"
                            className="ml-1 text-xs text-muted-foreground hover:text-destructive focus:outline-none"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveType(type);
                            }}
                            aria-label={`Remove ${type}`}
                          >
                            ×
                          </button>
                        </Badge>
                        {/* Color picker on click */}
                        <div
                          className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 flex gap-2 transition-all duration-200 z-10 ${isClicked ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                            }`}
                        >
                          {COLOR_OPTIONS.map((color) => (
                            <button
                              key={color}
                              type="button"
                              className={`w-6 h-6 rounded-full border-2 border-white shadow transition-transform hover:scale-110 focus:outline-none ${COLOR_CLASSES[color]} ${assignedColor === color ? 'ring-2 ring-accent' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAssignColor(type, color);
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {/* Add type badge/input */}
                  {addingType ? (
                    <input
                      autoFocus
                      className="px-3 py-1 text-xs font-medium rounded-full border bg-background focus:outline-none focus:ring-2 focus:ring-accent"
                      style={{ minWidth: 80, maxWidth: 160 }}
                      value={newType}
                      onChange={e => setNewType(e.target.value)}
                      onBlur={() => {
                        handleAddType();
                        setAddingType(false);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          handleAddType();
                          setAddingType(false);
                        } else if (e.key === 'Escape') {
                          setAddingType(false);
                          setNewType("");
                        }
                      }}
                    />
                  ) : (
                    <Badge
                      className="px-3 py-1 text-xs font-medium cursor-pointer bg-muted text-muted-foreground hover:bg-accent/10 border border-dashed border-accent"
                      onClick={() => setAddingType(true)}
                    >
                      + add type
                    </Badge>
                  )}
                </div>
              </div>

              {/* Display Settings Section */}
              <div className="bg-card rounded-xl shadow p-6">
                <h3 className="font-semibold text-lg mb-4">Display Settings</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Show highlight details</p>
                    <p className="text-xs text-muted-foreground">Display chapter and page numbers</p>
                  </div>
                  <Switch
                    checked={showHighlightDetails}
                    onCheckedChange={setShowHighlightDetails}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  )
}
