"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { X } from "lucide-react"

interface TagInputProps {
  tags: string[]
  onTagsChange: (tags: string[]) => void
  maxTags?: number
  suggestedTags?: string[]
}

export function TagInput({ tags, onTagsChange, maxTags = 10, suggestedTags = [] }: TagInputProps) {
  const [input, setInput] = useState("")
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  // Popular tags - can be customized
  const popularTags =
    suggestedTags.length > 0
      ? suggestedTags
      : [
          "web-dev",
          "learning",
          "career",
          "interview",
          "python",
          "nodejs",
          "react",
          "typescript",
          "nextjs",
          "frontend",
          "javascript",
          "css",
        ]

  const validateTag = (tag: string): string | null => {
    const trimmed = tag.trim().toLowerCase()
    if (!trimmed) return null
    if (trimmed.length < 2) return "Tag must be between 2-30 characters"
    if (trimmed.length > 30) return "Tag must be between 2-30 characters"
    if (!/^[a-z0-9-]+$/.test(trimmed)) return "Tags must be lowercase with hyphens only (e.g, web-dev)"
    if (tags.includes(trimmed)) return "Tag already added"
    return null
  }

  const addTag = (tag: string) => {
    const error = validateTag(tag)
    if (error) {
      setError(error)
      return
    }

    if (tags.length >= maxTags) {
      setError(`Maximum ${maxTags} tags allowed`)
      return
    }

    const trimmed = tag.trim().toLowerCase()
    onTagsChange([...tags, trimmed])
    setInput("")
    setError("")
    inputRef.current?.focus()
  }

  const removeTag = (index: number) => {
    onTagsChange(tags.filter((_, i) => i !== index))
    setError("")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addTag(input)
    } else if (e.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags.length - 1)
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Input
          ref={inputRef}
          placeholder="Type to add tags..."
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setError("")
          }}
          onKeyDown={handleKeyDown}
          className="bg-secondary border-border/50"
          aria-label="Add tags"
        />
        {error && <p className="text-destructive text-sm mt-1">{error}</p>}
      </div>

      {tags.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Selected Tags ({tags.length}/{maxTags}):
          </p>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <Badge key={tag} variant="secondary" className="gap-1 bg-primary/20 text-primary">
                {tag}
                <button
                  onClick={() => removeTag(index)}
                  className="ml-1 hover:bg-primary/30 rounded p-0.5"
                  aria-label={`Remove tag ${tag}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Tags */}
      {suggestedTags.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Suggested for you:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedTags.map(
              (tag) =>
                !tags.includes(tag) && (
                  <button
                    key={tag}
                    onClick={() => addTag(tag)}
                    className="px-2 py-1 text-sm bg-secondary hover:bg-secondary/80 text-muted-foreground rounded transition-colors"
                  >
                    + {tag}
                  </button>
                ),
            )}
          </div>
        </div>
      )}

      {/* Popular Tags */}
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Popular Tags:</p>
        <div className="flex flex-wrap gap-2">
          {popularTags.map(
            (tag) =>
              !tags.includes(tag) && (
                <button
                  key={tag}
                  onClick={() => addTag(tag)}
                  className="px-2 py-1 text-sm bg-secondary hover:bg-secondary/80 text-muted-foreground rounded transition-colors"
                >
                  + {tag}
                </button>
              ),
          )}
        </div>
      </div>
    </div>
  )
}
