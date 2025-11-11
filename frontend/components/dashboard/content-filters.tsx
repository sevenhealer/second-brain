"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Search } from "lucide-react"

interface ContentFiltersProps {
  filters: {
    search?: string
    type?: string
    priority?: string
    status?: string
    tags?: string[]
  }
  onFiltersChange: (filters: any) => void
}

const contentTypes = [
  "article",
  "video",
  "bookmark",
  "note",
  "research-paper",
  "tweet",
  "reddit",
  "podcast",
  "code-snippet",
  "image",
  "document",
  "course",
]

export function ContentFilters({ filters, onFiltersChange }: ContentFiltersProps) {
  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, search: value || undefined })
  }

  const handleTypeChange = (value: string) => {
    onFiltersChange({ ...filters, type: value || undefined })
  }

  const handlePriorityChange = (value: string) => {
    onFiltersChange({ ...filters, priority: value || undefined })
  }

  const handleStatusChange = (value: string) => {
    onFiltersChange({ ...filters, status: value || undefined })
  }

  const handleTagToggle = (tag: string) => {
    const currentTags = filters.tags || []
    const newTags = currentTags.includes(tag) ? currentTags.filter((t) => t !== tag) : [...currentTags, tag]
    onFiltersChange({ ...filters, tags: newTags.length > 0 ? newTags : undefined })
  }

  const handleClearFilters = () => {
    onFiltersChange({})
  }

  const hasActiveFilters =
    filters.search || filters.type || filters.priority || filters.status || (filters.tags && filters.tags.length > 0)

  return (
    <div className="space-y-4 p-4 bg-card border border-border/50 rounded-lg">
      {/* Search */}
      <div className="flex items-center gap-2">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search content..."
          value={filters.search || ""}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="bg-secondary border-border/50"
        />
      </div>

      {/* Filter Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Type</label>
          <Select value={filters.type || ""} onValueChange={handleTypeChange}>
            <SelectTrigger className="bg-secondary border-border/50">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              {contentTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Priority</label>
          <Select value={filters.priority || ""} onValueChange={handlePriorityChange}>
            <SelectTrigger className="bg-secondary border-border/50">
              <SelectValue placeholder="All priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
          <Select value={filters.status || ""} onValueChange={handleStatusChange}>
            <SelectTrigger className="bg-secondary border-border/50">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="to-read">To Read</SelectItem>
              <SelectItem value="reading">Reading</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <div className="flex items-end">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearFilters}
              className="w-full border-border/50 bg-transparent"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>

      {/* Active Tag Filters */}
      {filters.tags && filters.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-border/50">
          {filters.tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="cursor-pointer hover:bg-destructive/20"
              onClick={() => handleTagToggle(tag)}
            >
              {tag}
              <X className="w-3 h-3 ml-1" />
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
