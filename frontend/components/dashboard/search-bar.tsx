"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Settings, X } from "lucide-react"
import { useSearchSuggestions, usePopularTags } from "@/hooks/use-advanced-search"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSearch: (value: string) => void
  onFilterClick: () => void
  filterCount: number
}

export function SearchBar({ value, onChange, onSearch, onFilterClick, filterCount }: SearchBarProps) {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { data: suggestions } = useSearchSuggestions(value)
  const { data: popularTags } = usePopularTags()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      onSearch(value)
      setShowSuggestions(false)
    } else if (e.key === "Escape") {
      setShowSuggestions(false)
    }
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            placeholder="Search your brain... (Ctrl+K)"
            value={value}
            onChange={(e) => {
              onChange(e.target.value)
              setShowSuggestions(true)
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            className="pl-10 pr-10 bg-secondary border-border/50"
          />
          {value && (
            <button
              onClick={() => onChange("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onFilterClick}
          className="gap-2 relative bg-secondary border-border/50"
        >
          <Settings className="w-4 h-4" />
          Filters
          {filterCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {filterCount}
            </span>
          )}
        </Button>
      </div>

      {showSuggestions && value.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-lg z-50">
          {suggestions && (
            <div className="p-4">
              {suggestions.titles && suggestions.titles.length > 0 && (
                <>
                  <div className="text-xs font-semibold text-muted-foreground mb-2">Titles</div>
                  {suggestions.titles.map((title, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onChange(title)
                        onSearch(title)
                        setShowSuggestions(false)
                      }}
                      className="block w-full text-left px-2 py-2 text-sm hover:bg-secondary rounded truncate text-foreground"
                    >
                      {title}
                    </button>
                  ))}
                </>
              )}

              {suggestions.tags && suggestions.tags.length > 0 && (
                <>
                  <div className="text-xs font-semibold text-muted-foreground mt-3 mb-2">Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.tags.map((tag, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          onChange("")
                          setShowSuggestions(false)
                        }}
                        className="px-3 py-1 bg-secondary hover:bg-secondary/80 rounded-full text-sm text-foreground"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {(!suggestions || (suggestions.titles.length === 0 && suggestions.tags.length === 0)) && (
            <div className="p-4">
              <div className="text-xs font-semibold text-muted-foreground mb-3">Popular Tags</div>
              <div className="flex flex-wrap gap-2">
                {popularTags?.slice(0, 8).map((tag) => (
                  <button
                    key={tag.tag}
                    onClick={() => {
                      onChange("")
                      setShowSuggestions(false)
                    }}
                    className="px-3 py-1 bg-secondary hover:bg-secondary/80 rounded-full text-sm text-foreground"
                  >
                    #{tag.tag} ({tag.count})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
