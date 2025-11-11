"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { TopNav } from "@/components/dashboard/top-nav"
import { SearchBar } from "@/components/dashboard/search-bar"
import { SearchFiltersComponent } from "@/components/dashboard/search-filters"
import { useAdvancedSearch } from "@/hooks/use-advanced-search"
import { ContentCard } from "@/components/dashboard/content-card"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import Link from "next/link"

export default function SearchPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const { data, isLoading, filters, updateFilters, clearFilters, page, setPage, activeFilterCount } =
    useAdvancedSearch()

  const handleSearch = (query: string) => {
    updateFilters({ query })
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
              {/* Search Bar */}
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onSearch={handleSearch}
                onFilterClick={() => setShowFilters(true)}
                filterCount={activeFilterCount}
              />

              {/* Active Filters Display */}
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-2 items-center">
                  {filters.type && (
                    <div className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium flex items-center gap-2">
                      {filters.type}
                      <button onClick={() => updateFilters({ type: undefined })} className="hover:opacity-70">
                        ×
                      </button>
                    </div>
                  )}
                  {filters.tags.map((tag) => (
                    <div
                      key={tag}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium flex items-center gap-2"
                    >
                      #{tag}
                      <button
                        onClick={() => updateFilters({ tags: filters.tags.filter((t) => t !== tag) })}
                        className="hover:opacity-70"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {filters.priority.map((priority) => (
                    <div
                      key={priority}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium flex items-center gap-2"
                    >
                      {priority}
                      <button
                        onClick={() => updateFilters({ priority: filters.priority.filter((p) => p !== priority) })}
                        className="hover:opacity-70"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {filters.status.map((status) => (
                    <div
                      key={status}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium flex items-center gap-2"
                    >
                      {status}
                      <button
                        onClick={() => updateFilters({ status: filters.status.filter((s) => s !== status) })}
                        className="hover:opacity-70"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {activeFilterCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      Clear All
                    </Button>
                  )}
                </div>
              )}

              {/* Results */}
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : data && data.contents.length > 0 ? (
                <>
                  <div>
                    <p className="text-muted-foreground">
                      {data.pagination.totalItems} results {filters.query && `for "${filters.query}"`}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.contents.map((content) => (
                      <ContentCard key={content._id} content={content} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {data.pagination.totalPages > 1 && (
                    <div className="flex justify-center gap-2">
                      {Array.from({ length: data.pagination.totalPages }).map((_, i) => (
                        <Button
                          key={i + 1}
                          variant={page === i + 1 ? "default" : "outline"}
                          size="sm"
                          onClick={() => setPage(i + 1)}
                        >
                          {i + 1}
                        </Button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-20">
                  <p className="text-muted-foreground mb-4">No content found</p>
                  <Button asChild>
                    <Link href="/dashboard">Go back to Dashboard</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <SearchFiltersComponent
        open={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onFiltersChange={updateFilters}
        onClear={clearFilters}
        availableTags={[]}
      />
    </div>
  )
}
