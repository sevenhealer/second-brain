"use client"

import { useParams } from "next/navigation"
import { useSharedBrain } from "@/hooks/use-share-brain"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Loader2, ExternalLink } from "lucide-react"
import { useState } from "react"
import Link from "next/link"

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

export default function SharedBrainPage() {
  const params = useParams()
  const shareLink = params.shareLink as string
  const { data, isLoading, error } = useSharedBrain(shareLink)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("")

  const filteredContents = data?.contents?.filter((content) => {
    const matchesSearch = content.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = !filterType || content.type === filterType
    return matchesSearch && matchesType
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold text-foreground">Brain Not Found</h1>
        <p className="text-muted-foreground">This shared brain doesn't exist or has been unshared.</p>
        <Link href="/auth/sign-in">
          <Button className="bg-gradient-to-r from-primary to-accent">Create Your Own Second Brain</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-foreground">SecondBrain</h1>
          </div>
          <h2 className="text-2xl font-semibold text-foreground">{data?.username}'s Brain</h2>
          <p className="text-muted-foreground mt-2">Shared on {new Date(data?.sharedAt || "").toLocaleDateString()}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search and Filter */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <Input
              placeholder="Search contents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-secondary border-border/50"
            />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 bg-secondary border border-border/50 rounded-md text-foreground"
            >
              <option value="">All Types</option>
              <option value="article">Article</option>
              <option value="video">Video</option>
              <option value="bookmark">Bookmark</option>
              <option value="note">Note</option>
              <option value="research-paper">Research Paper</option>
              <option value="tweet">Tweet</option>
              <option value="reddit">Reddit</option>
              <option value="podcast">Podcast</option>
              <option value="code-snippet">Code Snippet</option>
              <option value="image">Image</option>
              <option value="document">Document</option>
              <option value="course">Course</option>
            </select>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {filteredContents?.map((content) => (
            <Card
              key={content._id}
              className="p-4 bg-card border-border/50 hover:border-primary/50 transition-colors flex flex-col"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{contentTypeIcons[content.type as string] || "📄"}</span>
                <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">{content.type}</span>
              </div>

              <h3 className="font-semibold text-foreground mb-2 line-clamp-2 flex-1">{content.title}</h3>

              {content.description && (
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{content.description}</p>
              )}

              {content.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {content.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="text-xs px-2 py-1 bg-secondary rounded-full text-muted-foreground">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-border/50">
                <span className="text-xs text-muted-foreground">
                  {content.readingTime ? `${content.readingTime} min` : ""}
                </span>
                <a href={content.link} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline" className="border-border/50 gap-1 bg-transparent">
                    <ExternalLink className="w-3 h-3" />
                    View
                  </Button>
                </a>
              </div>
            </Card>
          ))}
        </div>

        {filteredContents?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No content found matching your filters.</p>
          </div>
        )}

        {/* Total Count and CTA */}
        <div className="border-t border-border/50 pt-8 text-center">
          <p className="text-muted-foreground mb-4">Total: {data?.contents?.length || 0} items</p>
          <Link href="/auth/sign-in">
            <Button className="bg-gradient-to-r from-primary to-accent">Create Your Own Second Brain</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
