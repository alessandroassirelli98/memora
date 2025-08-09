import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sparkles } from "lucide-react"
import type { Highlight, AIInsight } from "@/types/book"

interface InsightsTabProps {
  highlights: Highlight[]
  aiInsights: AIInsight[]
  onGenerateAIInsights: () => Promise<void>
  getTypeForColor: (color: Highlight["color"]) => string
  getBadgeStyleForColor: (color: Highlight["color"]) => string
  showHighlightDetails: boolean
}

export function InsightsTab({ 
  highlights, 
  aiInsights, 
  onGenerateAIInsights, 
  getTypeForColor, 
  getBadgeStyleForColor,
  showHighlightDetails 
}: InsightsTabProps) {
  const [generatingAI, setGeneratingAI] = useState(false)

  const handleGenerateAIInsights = async () => {
    setGeneratingAI(true)
    await onGenerateAIInsights()
    setGeneratingAI(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-medium text-foreground">AI Insights</h3>
        <Button onClick={handleGenerateAIInsights} disabled={generatingAI} size="sm">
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
            <div key={parent.id} className="border rounded-lg p-4 bg-card">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getBadgeStyleForColor(parent.color)}>
                  {getTypeForColor(parent.color) || "Uncategorized"}
                </Badge>
                <span className="text-xs text-muted-foreground">{new Date(parent.date_created).toLocaleDateString()}</span>
              </div>
              <div className="font-medium text-foreground mb-1">{parent.text}</div>
              {parent.note && <div className="text-muted-foreground text-sm mb-1">{parent.note}</div>}
              {showHighlightDetails && (
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  {parent.chapter && <span>Chapter: {parent.chapter}</span>}
                  {parent.page_number && <span>Page: {parent.page_number}</span>}
                </div>
              )}
              {/* Render children if any */}
              {parent.child_ids && parent.child_ids.length > 0 && (
                <div className="mt-4 ml-4 border-l-2 border-border pl-4 space-y-3">
                  {highlights
                    .filter((h) => h.parent_id === parent.id)
                    .map((child) => (
                      <div key={child.id} className="bg-background rounded p-3 border">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={getBadgeStyleForColor(child.color)}>
                            {getTypeForColor(child.color) || "Uncategorized"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{new Date(child.date_created).toLocaleDateString()}</span>
                        </div>
                        <div className="font-medium text-foreground mb-1">{child.text}</div>
                        {child.note && <div className="text-muted-foreground text-sm mb-1">{child.note}</div>}
                        {showHighlightDetails && (
                          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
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
            <div key={orphan.id} className="border rounded-lg p-4 bg-muted">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getBadgeStyleForColor(orphan.color)}>
                  {getTypeForColor(orphan.color) || "Uncategorized"}
                </Badge>
                <span className="text-xs text-muted-foreground">{new Date(orphan.date_created).toLocaleDateString()}</span>
              </div>
              <div className="font-medium text-foreground mb-1">{orphan.text}</div>
              {orphan.note && <div className="text-muted-foreground text-sm mb-1">{orphan.note}</div>}
              {showHighlightDetails && (
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  {orphan.chapter && <span>Chapter: {orphan.chapter}</span>}
                  {orphan.page_number && <span>Page: {orphan.page_number}</span>}
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  )
} 