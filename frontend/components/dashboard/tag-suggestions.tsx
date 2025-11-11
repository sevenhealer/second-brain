"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import apiClient from "@/lib/axios"

interface TagSuggestionsProps {
  url: string
  title: string
  type: string
  onSuggestionsLoaded?: (tags: string[]) => void
}

export function TagSuggestions({ url, title, type, onSuggestionsLoaded }: TagSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!url || !title) return

      setIsLoading(true)
      try {
        const { data } = await apiClient.get("/api/v1/content/tags/suggestions/auto", {
          params: { url, title, type },
        })
        const suggested = data?.data?.suggestedTags || []
        setSuggestions(suggested)
        onSuggestionsLoaded?.(suggested)
      } catch (error) {
        console.log("[v0] Error fetching tag suggestions")
      } finally {
        setIsLoading(false)
      }
    }

    fetchSuggestions()
  }, [url, title, type, onSuggestionsLoaded])

  if (!suggestions.length) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Suggested tags:</span>
        {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
      </div>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((tag) => (
          <Badge key={tag} variant="outline" className="cursor-pointer hover:bg-primary/20">
            {tag}
          </Badge>
        ))}
      </div>
    </div>
  )
}
