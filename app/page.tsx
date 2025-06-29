import { Button } from "@/components/ui/button"
import { BookOpen } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center">
          <BookOpen className="w-16 h-16 text-slate-900 mx-auto mb-8" />
          <h1 className="text-4xl font-light text-slate-900 mb-6">Remember what you read</h1>
          <p className="text-lg text-slate-600 mb-8 font-light">
            Capture and review your reading highlights with AI-powered insights.
          </p>
          <Button size="lg" className="bg-slate-900 hover:bg-slate-800 text-white">
            Get Started
          </Button>
        </div>
      </div>
    </div>
  )
}
