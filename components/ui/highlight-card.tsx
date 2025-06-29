import { Card, CardContent } from "@/components/ui/card"
import { Quote, Calendar } from "lucide-react"

interface Highlight {
  id: string
  text: string
  note?: string
  page_number?: number
  chapter?: string
  date_created: string
  color: "yellow" | "blue" | "green" | "red" | "purple"
}

interface HighlightCardProps {
  highlight: Highlight
  showDetails?: boolean
}

const getColorClass = (color: Highlight["color"]) => {
  switch (color) {
    case "yellow":
      return "border-l-yellow-400"
    case "blue":
      return "border-l-blue-400"
    case "green":
      return "border-l-green-400"
    case "red":
      return "border-l-red-400"
    case "purple":
      return "border-l-purple-400"
    default:
      return "border-l-yellow-400"
  }
}

export default function HighlightCard({ highlight, showDetails }: HighlightCardProps) {
  return (
    <Card className={`border-l-4 ${getColorClass(highlight.color)} border-slate-200`}>
      <CardContent className="p-4">
        <div className="flex items-start mb-3">
          <Quote className="w-4 h-4 text-slate-400 mr-2 mt-0.5 flex-shrink-0" />
          <p className="text-slate-800 leading-relaxed">{highlight.text}</p>
        </div>

        {highlight.note && (
          <div className="bg-slate-50 p-3 rounded-md mb-3">
            <p className="text-sm text-slate-700">{highlight.note}</p>
          </div>
        )}

        <div className="flex items-center gap-3 text-xs text-slate-500">
          {showDetails && highlight.chapter && <span>{highlight.chapter}</span>}
          {showDetails && highlight.page_number && <span>Page {highlight.page_number}</span>}
          {showDetails && <div className="flex items-center">
            <Calendar className="w-3 h-3 mr-1" />
            {new Date(highlight.date_created).toLocaleDateString()}
          </div>}
        </div>
      </CardContent>
    </Card>
  )
}
