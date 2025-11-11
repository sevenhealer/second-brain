"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2, ExternalLink } from "lucide-react"
import type { Content } from "@/lib/types"
import { useDeleteContent } from "@/hooks/use-contents"
import { useURLMetadata } from "@/hooks/use-metadata"

interface ContentCardProps {
  content: Content
}

export function ContentCard({ content }: ContentCardProps) {
  const { mutate: deleteContent } = useDeleteContent()
  const { data: embedData } = useURLMetadata(content.link)

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this content?")) {
      deleteContent(content._id)
    }
  }

  const getTypeIcon = (type?: string) => {
    switch (type) {
      case "article":
        return "📄"
      case "video":
        return "🎥"
      case "bookmark":
        return "🔖"
      case "note":
        return "📝"
      case "research-paper":
        return "📚"
      case "tweet":
        return "𝕏"
      case "reddit":
        return "🔴"
      case "podcast":
        return "🎙️"
      case "code-snippet":
        return "💻"
      case "image":
        return "🖼️"
      case "document":
        return "📃"
      case "course":
        return "🎓"
      default:
        return "📌"
    }
  }

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/20 text-red-700 dark:text-red-400"
      case "medium":
        return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400"
      case "low":
        return "bg-green-500/20 text-green-700 dark:text-green-400"
      default:
        return "bg-gray-500/20 text-gray-700 dark:text-gray-400"
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow bg-card border-border/50 h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border/30">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-foreground line-clamp-2 flex-1">{content.title}</h3>
          <span className="text-xl">{getTypeIcon(content.type)}</span>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          {content.type && (
            <Badge variant="secondary" className="text-xs capitalize">
              {content.type}
            </Badge>
          )}
          {content.priority && (
            <Badge className={`text-xs capitalize ${getPriorityColor(content.priority)}`}>{content.priority}</Badge>
          )}
          {content.status && (
            <Badge variant="outline" className="text-xs capitalize">
              {content.status}
            </Badge>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-4 space-y-3">
        {content.description && <p className="text-sm text-muted-foreground line-clamp-2">{content.description}</p>}

        {/* Tags */}
        {content.tags && content.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {content.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs bg-secondary text-foreground px-2 py-1 rounded">
                #{tag}
              </span>
            ))}
            {content.tags.length > 3 && (
              <span className="text-xs text-muted-foreground px-2 py-1">+{content.tags.length - 3}</span>
            )}
          </div>
        )}

        {/* Meta info */}
        <div className="text-xs text-muted-foreground space-y-1">
          {content.readingTime && <p>Reading time: {content.readingTime} min</p>}
          <p>{new Date(content.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border/30 flex gap-2">
        <Button variant="ghost" size="sm" className="flex-1" asChild>
          <a
            href={content.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Open
          </a>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  )
}
