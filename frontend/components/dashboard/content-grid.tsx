"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trash2, Clock, AlertCircle, MoreVertical, Wand2 } from "lucide-react"
import { useContents, useDeleteContent } from "@/hooks/use-contents"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useGenerateSummary, useExtractTags } from "@/hooks/use-ai"
import { useToast } from "@/hooks/use-toast"
import { ContentEmbed } from "@/components/embeds/content-embed"

const contentTypeIcons: Record<string, string> = {
  article: "📰",
  video: "🎥",
  bookmark: "🔖",
  note: "📝",
  "research-paper": "📚",
  tweet: "𝕏",
  reddit: "🤖",
  podcast: "🎙️",
  "code-snippet": "💻",
  image: "🖼️",
  document: "📄",
  course: "🎓",
}

const statusColors: Record<string, string> = {
  "to-read": "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",
  reading: "bg-blue-500/20 text-blue-700 dark:text-blue-400",
  completed: "bg-green-500/20 text-green-700 dark:text-green-400",
}

const priorityColors: Record<string, string> = {
  low: "text-gray-500",
  medium: "text-yellow-500",
  high: "text-red-500",
}

export function ContentGrid() {
  const { data: contents, isLoading, error } = useContents()
  const { mutate: deleteContent, isPending: isDeleting } = useDeleteContent()
  const { mutate: generateSummary, isPending: isGeneratingSummary } = useGenerateSummary()
  const { mutate: extractTags, isPending: isExtractingTags } = useExtractTags()
  const { toast } = useToast()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="h-64 bg-secondary rounded-lg animate-pulse" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive">
        Failed to load content. Please try again.
      </div>
    )
  }

  if (!contents || contents.length === 0) {
    return (
      <Card className="md:col-span-2 lg:col-span-3 border-border/50 bg-card/50 p-12 flex flex-col items-center justify-center text-center">
        <div className="text-4xl mb-4">📝</div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No content saved yet</h3>
        <p className="text-muted-foreground mb-6">
          Start building your second brain by adding your first piece of content
        </p>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max">
      {contents.map((content) => (
        <Card
          key={content._id}
          className="overflow-hidden bg-card border-border/50 hover:border-primary/50 hover:shadow-lg transition-all group flex flex-col"
        >
          <div className="relative bg-secondary overflow-hidden h-48 w-full flex-shrink-0">
            <ContentEmbed content={content} />

            {!content.metadata && !content.embed && (
              <img
                src="/content-creation-process.png"
                alt={content.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            )}

            {/* Content Type Badge */}
            <div className="absolute top-3 left-3 flex items-center gap-1">
              <span className="text-lg">{contentTypeIcons[content.type || "bookmark"] || "📌"}</span>
              <Badge className="bg-primary/80 backdrop-blur-sm text-primary-foreground text-xs font-semibold">
                {content.type || "Bookmark"}
              </Badge>
            </div>

            {/* Priority Indicator */}
            {content.priority && (
              <div className="absolute top-3 right-3">
                <AlertCircle className={`w-5 h-5 ${priorityColors[content.priority]}`} />
              </div>
            )}

            {/* AI actions dropdown */}
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 bg-black/50 hover:bg-black/70">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {!content.description && (
                    <DropdownMenuItem
                      onClick={() => {
                        generateSummary(content._id, {
                          onSuccess: () => toast({ title: "Summary generated successfully!" }),
                        })
                      }}
                      disabled={isGeneratingSummary}
                    >
                      <Wand2 className="w-4 h-4 mr-2" />
                      {isGeneratingSummary ? "Generating..." : "Generate Summary"}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => {
                      extractTags(content._id, {
                        onSuccess: () => toast({ title: "Tags extracted successfully!" }),
                      })
                    }}
                    disabled={isExtractingTags}
                  >
                    <Wand2 className="w-4 h-4 mr-2" />
                    {isExtractingTags ? "Extracting..." : "Extract Smart Tags"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => deleteContent(content._id)}
                    disabled={isDeleting}
                    className="text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="p-4 flex flex-col flex-1">
            <h3 className="font-semibold text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors">
              {content.title}
            </h3>

            {/* Status Badge */}
            {content.status && (
              <div className="mb-3">
                <Badge className={`text-xs ${statusColors[content.status]}`}>
                  {content.status === "to-read" && "To Read"}
                  {content.status === "reading" && "Reading"}
                  {content.status === "completed" && "Completed"}
                </Badge>
              </div>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {content.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-secondary text-muted-foreground text-xs rounded hover:text-primary transition-colors"
                >
                  {tag}
                </span>
              ))}
              {content.tags.length > 3 && (
                <span className="px-2 py-1 text-muted-foreground text-xs">+{content.tags.length - 3}</span>
              )}
            </div>

            {/* Reading Time */}
            {content.readingTime && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                <Clock className="w-3 h-3" />
                {content.readingTime} min read
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-border/50 mt-auto">
              <p className="text-xs text-muted-foreground">{new Date(content.createdAt).toLocaleDateString()}</p>
              <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                <a href={content.link} target="_blank" rel="noopener noreferrer">
                  View
                </a>
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
