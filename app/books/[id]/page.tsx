"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useBookData } from "@/hooks/useBookData"
import { useHighlightTypes } from "@/hooks/useHighlightTypes"
import { BookHeader } from "@/components/book/book-header"
import { HighlightsTab } from "@/components/book/highlights-tab"
import { InsightsTab } from "@/components/book/insights-tab"
import { SettingsTab } from "@/components/book/settings-tab"

export default function BookDetailPage() {
  const params = useParams()
  const bookId = params.id as string

  // Custom hooks for data management
  const { book, highlights, aiInsights, loading, addHighlight, generateAIInsights } = useBookData(bookId)
  const {
    types,
    newType,
    setNewType,
    addingType,
    setAddingType,
    typeColorMap,
    clickedType,
    setClickedType,
    getTypeForColor,
    getBadgeStyleForColor,
    handleAddType,
    handleRemoveType,
    handleAssignColor,
  } = useHighlightTypes()

  // Display settings
  const [showHighlightDetails, setShowHighlightDetails] = useState(true)

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Book not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-6">
        <BookHeader book={book} />

        {/* Tabs */}
        <Tabs defaultValue="highlights" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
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

          <TabsContent value="highlights">
            <HighlightsTab
              highlights={highlights}
              onAddHighlight={addHighlight}
              showHighlightDetails={showHighlightDetails}
            />
          </TabsContent>

          <TabsContent value="ai-insights">
            <InsightsTab
              highlights={highlights}
              aiInsights={aiInsights}
              onGenerateAIInsights={generateAIInsights}
              getTypeForColor={getTypeForColor}
              getBadgeStyleForColor={getBadgeStyleForColor}
              showHighlightDetails={showHighlightDetails}
            />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsTab
              types={types}
              newType={newType}
              setNewType={setNewType}
              addingType={addingType}
              setAddingType={setAddingType}
              typeColorMap={typeColorMap}
              clickedType={clickedType}
              setClickedType={setClickedType}
              handleAddType={handleAddType}
              handleRemoveType={handleRemoveType}
              handleAssignColor={handleAssignColor}
              showHighlightDetails={showHighlightDetails}
              setShowHighlightDetails={setShowHighlightDetails}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
