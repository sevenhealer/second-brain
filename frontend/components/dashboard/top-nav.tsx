"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Menu, Search, LogOut, Share2 } from "lucide-react"
import { useLogout } from "@/hooks/use-auth"
import { ThemeToggle } from "./theme-toggle"
import { ShareBrainModal } from "./share-brain-modal"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface TopNavProps {
  onMenuClick: () => void
}

export function TopNav({ onMenuClick }: TopNavProps) {
  const router = useRouter()
  const logout = useLogout()
  const [user, setUser] = useState<{ username: string; email: string; avatar?: string } | null>(null)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")

  useEffect(() => {
    const userData = localStorage.getItem("user-data")
    if (userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const getAvatarColor = (username?: string) => {
    if (!username) return "from-primary to-accent"
    const colors = [
      "from-blue-500 to-purple-500",
      "from-red-500 to-pink-500",
      "from-green-500 to-teal-500",
      "from-yellow-500 to-orange-500",
      "from-indigo-500 to-blue-500",
    ]
    const index = username.charCodeAt(0) % colors.length
    return colors[index]
  }

  const handleSearchKeydown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchValue.trim()) {
      router.push(`/dashboard/search?q=${encodeURIComponent(searchValue)}`)
      setSearchValue("")
    }
  }

  return (
    <>
      <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto gap-4">
          <Button variant="ghost" size="sm" className="md:hidden" onClick={onMenuClick}>
            <Menu className="w-5 h-5" />
          </Button>

          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search content... (Ctrl+K)"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={handleSearchKeydown}
                className="pl-10 bg-secondary border-border/50"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setIsShareModalOpen(true)} title="Share your second brain">
              <Share2 className="w-5 h-5" />
            </Button>

            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={`w-9 h-9 bg-gradient-to-r ${getAvatarColor(
                    user?.username,
                  )} rounded-full cursor-pointer flex items-center justify-center text-white font-semibold text-sm hover:opacity-80 transition-opacity`}
                  title={user?.username || "User"}
                >
                  {user?.username?.[0]?.toUpperCase() || "U"}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-card border-border/50">
                <DropdownMenuLabel className="text-foreground">
                  <div className="flex flex-col">
                    <span className="font-semibold">{user?.username || "User"}</span>
                    <span className="text-xs text-muted-foreground">{user?.email || ""}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/50" />
                <DropdownMenuItem
                  onClick={() => logout()}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <ShareBrainModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} />
    </>
  )
}
