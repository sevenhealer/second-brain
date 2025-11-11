"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { useEffect, useState } from "react"

interface SidebarProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface User {
  username: string
  email: string
}

export function Sidebar({ open, onOpenChange }: SidebarProps) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem("user-data")
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
      } catch (error) {
        console.error("Failed to parse user data:", error)
      }
    }
  }, [])

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: "🏠" },
    { href: "/dashboard/content", label: "All Content", icon: "📋" },
    { href: "/dashboard/search", label: "Advanced Search", icon: "🔍" },
    { href: "/dashboard/tags", label: "Tags", icon: "🏷️" },
    { href: "/dashboard/ai", label: "AI Assistant", icon: "✨" },
    { href: "/dashboard/settings", label: "Settings", icon: "⚙️" },
  ]

  const getGradientColors = (username: string) => {
    const colors = [
      "from-blue-500 to-blue-600",
      "from-purple-500 to-purple-600",
      "from-pink-500 to-pink-600",
      "from-green-500 to-green-600",
      "from-orange-500 to-orange-600",
      "from-cyan-500 to-cyan-600",
      "from-red-500 to-red-600",
      "from-indigo-500 to-indigo-600",
    ]
    const index = username.charCodeAt(0) % colors.length
    return colors[index]
  }

  return (
    <>
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border/50 transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full",
          "md:relative md:translate-x-0",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header with logo and close button */}
          <div className="flex items-center justify-between p-6 border-b border-border/50">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
                <span className="text-sm font-bold text-primary-foreground">SB</span>
              </div>
              <span className="font-bold text-foreground hidden sm:inline">SecondBrain</span>
            </Link>
            <Button variant="ghost" size="sm" className="md:hidden" onClick={() => onOpenChange(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Navigation items */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-secondary"
                  onClick={() => onOpenChange(false)}
                >
                  <span className="mr-3">{item.icon}</span>
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>

          {/* Footer with user info */}
          <div className="border-t border-border/50 p-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 bg-gradient-to-r ${user ? getGradientColors(user.username) : "from-primary to-accent"} rounded-full flex items-center justify-center flex-shrink-0`}
              >
                <span className="text-sm font-bold text-white">{user?.username?.[0]?.toUpperCase() || "U"}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user?.username || "User"}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email || "user@example.com"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {open && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => onOpenChange(false)} />}
    </>
  )
}
