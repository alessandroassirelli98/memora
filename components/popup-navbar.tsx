"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { BookOpen, User, LogOut } from "lucide-react"
import { createSupabaseClient } from "@/lib/supabase/client"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import { Sun, Moon } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"
import { useTheme } from "next-themes"

export function PopupNavbar({ onLogoClick, onSignIn, onLogout }: { onLogoClick?: () => void; onSignIn?: () => void; onLogout?: () => void }) {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createSupabaseClient()
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    // Trigger the logout callback to show landing page
    if (onLogout) {
      onLogout()
    }
  }

  const handleLogoClick = () => {
    // Navigate to the extension's landing page
    if (onLogoClick) {
      onLogoClick()
    }
  }

  const handleSignIn = () => {
    // Trigger sign in flow
    if (onSignIn) {
      onSignIn()
    }
  }

  // Prevent hydration mismatch by not rendering theme toggle until mounted
  if (!mounted) {
    return (
      <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-colors">
        <div className="px-3 py-2">
          <div className="flex h-10 items-center justify-between">
            <div 
              className="flex items-center space-x-2 select-none cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleLogoClick}
            >
              <BookOpen className="h-5 w-5 text-accent" />
              <span className="font-semibold text-lg tracking-tight text-accent">Readwise</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="h-7 w-7 bg-muted rounded-md animate-pulse" />
              {loading ? (
                <div className="w-6 h-6 bg-muted rounded-full animate-pulse" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-7 w-7 rounded-full p-0">
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className="text-xs">{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-40" align="end">
                    <div className="px-2 py-1.5">
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-xs">
                      <LogOut className="mr-2 h-3 w-3" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-7 px-2 text-xs"
                  onClick={handleSignIn}
                >
                  <User className="h-3 w-3 mr-1" />
                  Sign in
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>
    )
  }

  return (
    <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-colors">
      <div className="px-3 py-2">
        <div className="flex h-10 items-center justify-between">
          <div 
            className="flex items-center space-x-2 select-none cursor-pointer hover:opacity-80 transition-opacity"
            onClick={handleLogoClick}
          >
            <BookOpen className="h-5 w-5 text-accent" />
            <span className="font-semibold text-lg tracking-tight text-accent">Readwise</span>
          </div>
          <div className="flex items-center gap-1">
            <Toggle
              aria-label="Toggle dark mode"
              pressed={resolvedTheme === 'dark'}
              onPressedChange={(on) => setTheme(on ? 'dark' : 'light')}
              variant="outline"
              size="sm"
              className="h-7 w-7 border-none focus:ring-0 focus:outline-none"
            >
              {resolvedTheme === 'dark' ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
            </Toggle>
            {loading ? (
              <div className="w-6 h-6 bg-muted rounded-full animate-pulse" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-7 w-7 rounded-full p-0">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-xs">{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-40" align="end">
                  <div className="px-2 py-1.5">
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-xs">
                    <LogOut className="mr-2 h-3 w-3" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 px-2 text-xs"
                onClick={handleSignIn}
              >
                <User className="h-3 w-3 mr-1" />
                Sign in
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
} 