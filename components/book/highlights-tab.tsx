import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, Quote } from "lucide-react"
import HighlightCard from "@/components/ui/highlight-card"
import type { Highlight } from "@/types/book"

interface HighlightsTabProps {
  highlights: Highlight[]
  onAddHighlight: (text: string) => void
  showHighlightDetails: boolean
}

export function HighlightsTab({ highlights, onAddHighlight, showHighlightDetails }: HighlightsTabProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [newHighlight, setNewHighlight] = useState("")
  const [showAddHighlight, setShowAddHighlight] = useState(false)

  const handleAddHighlight = () => {
    if (!newHighlight.trim()) return
    onAddHighlight(newHighlight)
    setNewHighlight("")
    setShowAddHighlight(false)
  }

  const filteredHighlights = highlights.filter((highlight) =>
    highlight.text.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-4">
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
              <Button onClick={handleAddHighlight} disabled={!newHighlight.trim()} size="sm">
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
          <HighlightCard 
            key={highlight.id} 
            highlight={{ ...highlight, color: highlight.color }} 
            showDetails={showHighlightDetails} 
          />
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
    </div>
  )
} 