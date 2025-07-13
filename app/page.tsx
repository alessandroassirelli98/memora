"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { BookOpen, Sparkles, Star, CheckCircle, Lightbulb } from "lucide-react"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import { createSupabaseClient } from "@/lib/supabase/client"



export default function HomePage() {
  const router = useRouter()
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const supabase = createSupabaseClient()



  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
    }

    getUser()
  }, [supabase.auth])

  const handleGetStarted = () => {
    console.log("Button clicked!");
    if(user){
      router.push(`/books`)
    } else{
      router.push(`auth/login`)
    }
    // your logic here (e.g., navigate, trigger state change, etc.)
  };
  
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <BookOpen className="w-16 h-16 text-accent mx-auto mb-8" />
          <h1 className="text-4xl md:text-5xl font-semibold mb-4 tracking-tight">Never Forget What You Read</h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 font-light">
            Capture, organize, and review your reading highlights with AI-powered insights. Make your reading truly memorable.
          </p>
          <Button size="lg" className="bg-accent text-white hover:bg-accent/90 transition" onClick={handleGetStarted}>Get Started</Button>
        </div>

        {/* How It Works */}
        <div className="max-w-4xl mx-auto mb-20">
          <h2 className="text-2xl font-semibold text-center mb-10">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 rounded-xl bg-card shadow-sm">
              <BookOpen className="w-10 h-10 text-accent mb-4" />
              <h3 className="font-medium text-lg mb-2">Capture Highlights</h3>
              <p className="text-muted-foreground">Save the best ideas and quotes from your books in seconds.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-xl bg-card shadow-sm">
              <Sparkles className="w-10 h-10 text-accent mb-4" />
              <h3 className="font-medium text-lg mb-2">AI-Powered Insights</h3>
              <p className="text-muted-foreground">Let AI summarize, connect, and surface what matters most to you.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-xl bg-card shadow-sm">
              <Star className="w-10 h-10 text-accent mb-4" />
              <h3 className="font-medium text-lg mb-2">Review & Remember</h3>
              <p className="text-muted-foreground">Easily revisit your highlights and never lose track of what you've learned.</p>
            </div>
          </div>
        </div>

        {/* Why Use This App */}
        <div className="max-w-4xl mx-auto mb-10">
          <h2 className="text-2xl font-semibold text-center mb-10">Why use Readwise Clone?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-8 h-8 text-accent mt-1" />
              <div>
                <h4 className="font-medium text-lg mb-1">Stay Organized</h4>
                <p className="text-muted-foreground">All your book notes and highlights in one beautiful, searchable place.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Lightbulb className="w-8 h-8 text-accent mt-1" />
              <div>
                <h4 className="font-medium text-lg mb-1">Unlock Insights</h4>
                <p className="text-muted-foreground">AI helps you discover patterns and connections you might miss on your own.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Star className="w-8 h-8 text-accent mt-1" />
              <div>
                <h4 className="font-medium text-lg mb-1">Build Lasting Knowledge</h4>
                <p className="text-muted-foreground">Regular review means you actually remember and use what you read.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Sparkles className="w-8 h-8 text-accent mt-1" />
              <div>
                <h4 className="font-medium text-lg mb-1">Minimal & Effortless</h4>
                <p className="text-muted-foreground">A distraction-free, modern interface that makes reading retention easy.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
