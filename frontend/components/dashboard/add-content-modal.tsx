"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Loader2, ChevronDown } from "lucide-react"
import { useCreateContent } from "@/hooks/use-contents"
import { TagInput } from "./tag-input"
import { contentSchema, type ContentFormData } from "@/lib/validation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useURLMetadata } from "@/hooks/use-metadata"
import { URLPreview } from "./url-preview"

const contentTypes = [
  { value: "article", label: "Article", icon: "📰" },
  { value: "video", label: "Video", icon: "🎥" },
  { value: "bookmark", label: "Bookmark", icon: "🔖" },
  { value: "note", label: "Note", icon: "📝" },
  { value: "research-paper", label: "Research", icon: "📚" },
  { value: "tweet", label: "Tweet", icon: "𝕏" },
  { value: "reddit", label: "Reddit", icon: "🤖" },
  { value: "podcast", label: "Podcast", icon: "🎙️" },
  { value: "code-snippet", label: "Code", icon: "💻" },
  { value: "image", label: "Image", icon: "🖼️" },
  { value: "document", label: "Document", icon: "📄" },
  { value: "course", label: "Course", icon: "🎓" },
]

interface AddContentModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AddContentModal({ isOpen, onClose }: AddContentModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<ContentFormData>({
    resolver: zodResolver(contentSchema),
    defaultValues: {
      type: "article",
      status: "to-read",
      priority: "medium",
      tags: [],
    },
  })

  const { mutate: createContent, isPending } = useCreateContent()
  const [contentType, setContentType] = useState<string>("article")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [showAdvanced, setShowAdvanced] = useState(false)
  const title = watch("title")
  const link = watch("link")
  const urlInputRef = useState<string>("")

  const { data: metadata, isLoading: isLoadingMetadata } = useURLMetadata(link || "")

  const titleLength = title?.length || 0

  const onSubmit = (data: ContentFormData) => {
    console.log("[v0] Submitting content:", data)
    createContent(
      {
        title: data.title || metadata?.title,
        link: data.link || undefined,
        tags: selectedTags.length > 0 ? selectedTags : [],
        type: contentType as any,
        description: data.description || metadata?.description || undefined,
        priority: data.priority || "medium",
        status: data.status || "to-read",
        readingTime: data.readingTime || undefined,
      },
      {
        onSuccess: () => {
          console.log("[v0] Content saved successfully")
          reset()
          setContentType("article")
          setSelectedTags([])
          setShowAdvanced(false)
          onClose()
        },
        onError: (error: any) => {
          console.log("[v0] Error saving content:", error.response?.data || error.message)
        },
      },
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card border-border/50 text-foreground max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Content to SecondBrain</DialogTitle>
          <DialogDescription>Save and organize your favorite content with powerful features</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Section 1: Content Type */}
          <div>
            <Label className="text-foreground mb-3 block">Content Type</Label>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {contentTypes.map((type) => (
                <Card
                  key={type.value}
                  className={`p-2 text-center cursor-pointer transition-all border-border/50 hover:border-primary/50 ${
                    contentType === type.value
                      ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/50"
                      : "bg-secondary hover:bg-secondary/80"
                  }`}
                  onClick={() => setContentType(type.value)}
                >
                  <div className="text-xl mb-0.5">{type.icon}</div>
                  <p className="text-xs font-medium truncate">{type.label}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Section 2: Basic Information */}
          <div className="space-y-4 border-t border-border/50 pt-6">
            <div>
              <div className="flex justify-between items-center mb-1">
                <Label htmlFor="title" className="text-foreground">
                  Title
                </Label>
                <span className="text-xs text-muted-foreground">{titleLength}/200</span>
              </div>
              <Input
                id="title"
                placeholder="Enter content title"
                {...register("title")}
                className="mt-1 bg-secondary border-border/50"
                aria-label="Content title"
              />
              {errors.title && <p className="text-destructive text-sm mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <Label htmlFor="link" className="text-foreground">
                URL <span className="text-destructive">*</span>
              </Label>
              <Input
                id="link"
                type="url"
                placeholder="https://example.com"
                {...register("link")}
                className="mt-1 bg-secondary border-border/50"
                aria-label="Content URL"
                required
              />
              {errors.link && <p className="text-destructive text-sm mt-1">{errors.link.message}</p>}

              {link && (
                <div className="mt-4">
                  <URLPreview url={link} />
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Advanced Tags Section */}
          <div className="space-y-4 border-t border-border/50 pt-6">
            <Label className="text-foreground">Tags</Label>
            <TagInput tags={selectedTags} onTagsChange={setSelectedTags} maxTags={10} />
            {errors.tags && <p className="text-destructive text-sm">{errors.tags.message}</p>}
          </div>

          {/* Section 4: Optional Fields (Expandable) */}
          <div className="border-t border-border/50 pt-6">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Show Advanced Options
              <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
            </button>

            {showAdvanced && (
              <div className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="description" className="text-foreground">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Add a description or summary..."
                    {...register("description")}
                    className="mt-1 bg-secondary border-border/50 resize-none"
                    rows={3}
                  />
                  {errors.description && <p className="text-destructive text-sm mt-1">{errors.description.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-foreground">Priority</Label>
                    <Select defaultValue="medium" onValueChange={(value) => setValue("priority", value as any)}>
                      <SelectTrigger className="mt-1 bg-secondary border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-foreground">Status</Label>
                    <Select defaultValue="to-read" onValueChange={(value) => setValue("status", value as any)}>
                      <SelectTrigger className="mt-1 bg-secondary border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="to-read">To Read</SelectItem>
                        <SelectItem value="reading">Reading</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="readingTime" className="text-foreground">
                    Reading Time (minutes)
                  </Label>
                  <Input
                    id="readingTime"
                    type="number"
                    min="1"
                    max="1000"
                    placeholder="Estimated reading time"
                    {...register("readingTime", { valueAsNumber: true })}
                    className="mt-1 bg-secondary border-border/50"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 5: Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-border/50">
            <Button
              variant="outline"
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="border-border/50 bg-transparent"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isPending ? "Saving..." : "Save Content"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
