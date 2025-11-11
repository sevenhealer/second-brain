"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import type { SearchFilters } from "@/lib/types"

const CONTENT_TYPES = [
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

const PLATFORMS = ["youtube", "twitter", "reddit", "github", "medium", "other"]

interface SearchFiltersProps {
  open: boolean
  onClose: () => void
  filters: SearchFilters
  onFiltersChange: (filters: Partial<SearchFilters>) => void
  onClear: () => void
  availableTags: string[]
}

export function SearchFiltersComponent({
  open,
  onClose,
  filters,
  onFiltersChange,
  onClear,
  availableTags,
}: SearchFiltersProps) {
  const [fromDate, setFromDate] = useState<string>(filters.dateFrom ? filters.dateFrom.toISOString().split("T")[0] : "")
  const [toDate, setToDate] = useState<string>(filters.dateTo ? filters.dateTo.toISOString().split("T")[0] : "")

  if (!open) return null

  const handleQuickDate = (days?: number) => {
    const end = new Date()
    const start = new Date()
    if (days) {
      start.setDate(start.getDate() - days)
    } else {
      start.setFullYear(1970, 0, 1)
    }
    setFromDate(start.toISOString().split("T")[0])
    setToDate(end.toISOString().split("T")[0])
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      <div className="relative ml-auto w-full max-w-sm bg-card border-l border-border shadow-lg overflow-y-auto">
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-border bg-card/95 backdrop-blur">
          <h2 className="text-lg font-semibold text-foreground">Filters</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Content Type */}
          <div>
            <h3 className="font-semibold text-sm text-foreground mb-3">Content Type</h3>
            <div className="grid grid-cols-2 gap-2">
              {CONTENT_TYPES.map((type) => (
                <label key={type} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.type === type}
                    onChange={(e) => {
                      onFiltersChange({ type: e.target.checked ? type : undefined })
                    }}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground capitalize">{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div>
            <h3 className="font-semibold text-sm text-foreground mb-3">Priority</h3>
            <div className="space-y-2">
              {["low", "medium", "high"].map((priority) => (
                <label key={priority} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.priority.includes(priority)}
                    onChange={(e) => {
                      const newPriority = e.target.checked
                        ? [...filters.priority, priority]
                        : filters.priority.filter((p) => p !== priority)
                      onFiltersChange({ priority: newPriority })
                    }}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground capitalize">{priority}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <h3 className="font-semibold text-sm text-foreground mb-3">Status</h3>
            <div className="space-y-2">
              {["to-read", "reading", "completed"].map((status) => (
                <label key={status} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.status.includes(status)}
                    onChange={(e) => {
                      const newStatus = e.target.checked
                        ? [...filters.status, status]
                        : filters.status.filter((s) => s !== status)
                      onFiltersChange({ status: newStatus })
                    }}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground capitalize">{status}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="font-semibold text-sm text-foreground mb-3">Platform</h3>
            <div className="grid grid-cols-2 gap-2">
              {PLATFORMS.map((platform) => (
                <label key={platform} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.platform.includes(platform)}
                    onChange={(e) => {
                      const newPlatform = e.target.checked
                        ? [...filters.platform, platform]
                        : filters.platform.filter((p) => p !== platform)
                      onFiltersChange({ platform: newPlatform })
                    }}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground capitalize">{platform}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <h3 className="font-semibold text-sm text-foreground mb-3">Date Range</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">From</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value)
                    onFiltersChange({ dateFrom: e.target.value ? new Date(e.target.value) : undefined })
                  }}
                  className="w-full px-3 py-2 bg-secondary border border-border rounded text-foreground text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">To</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => {
                    setToDate(e.target.value)
                    onFiltersChange({ dateTo: e.target.value ? new Date(e.target.value) : undefined })
                  }}
                  className="w-full px-3 py-2 bg-secondary border border-border rounded text-foreground text-sm"
                />
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <button
                onClick={() => handleQuickDate(7)}
                className="w-full px-3 py-2 text-sm bg-secondary hover:bg-secondary/80 rounded text-foreground"
              >
                Last 7 Days
              </button>
              <button
                onClick={() => handleQuickDate(30)}
                className="w-full px-3 py-2 text-sm bg-secondary hover:bg-secondary/80 rounded text-foreground"
              >
                Last 30 Days
              </button>
              <button
                onClick={() => handleQuickDate(365)}
                className="w-full px-3 py-2 text-sm bg-secondary hover:bg-secondary/80 rounded text-foreground"
              >
                This Year
              </button>
              <button
                onClick={() => {
                  setFromDate("")
                  setToDate("")
                  onFiltersChange({ dateFrom: undefined, dateTo: undefined })
                }}
                className="w-full px-3 py-2 text-sm bg-secondary hover:bg-secondary/80 rounded text-foreground"
              >
                All Time
              </button>
            </div>
          </div>

          {/* Sort */}
          <div>
            <h3 className="font-semibold text-sm text-foreground mb-3">Sort By</h3>
            <select
              value={filters.sortBy}
              onChange={(e) => onFiltersChange({ sortBy: e.target.value as any })}
              className="w-full px-3 py-2 bg-secondary border border-border rounded text-foreground text-sm"
            >
              <option value="relevance">Relevance</option>
              <option value="date">Date</option>
              <option value="title">Title</option>
            </select>
          </div>

          <div>
            <select
              value={filters.order}
              onChange={(e) => onFiltersChange({ order: e.target.value as any })}
              className="w-full px-3 py-2 bg-secondary border border-border rounded text-foreground text-sm"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button variant="outline" onClick={onClear} className="flex-1 bg-transparent">
              Clear All
            </Button>
            <Button onClick={onClose} className="flex-1">
              Apply
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
