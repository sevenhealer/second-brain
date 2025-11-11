"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { TopNav } from "@/components/dashboard/top-nav"
import { ContentFilters } from "@/components/dashboard/content-filters"
import { useContents } from "@/hooks/use-contents"

export default function ContentSearchPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [filters, setFilters] = useState<{
    search?: string
    type?: string
    priority?: string
    status?: string
    tags?: string[]
  }>({})

  const { data: contents = [], isLoading, error } = useContents(filters)

  return (
    <div className="flex h-screen bg-background">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground">All Content</h1>
                <p className="text-muted-foreground mt-2">Search and filter your saved content</p>
              </div>

              <ContentFilters filters={filters} onFiltersChange={setFilters} />

              <div className="my-6 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {isLoading ? "Loading..." : `Found ${contents.length} result${contents.length !== 1 ? "s" : ""}`}
                </p>
              </div>

              {error ? (
                <div className="p-4 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive">
                  Failed to load content. Please try again.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {isLoading ? (
                    [...Array(6)].map((_, i) => <div key={i} className="h-64 bg-secondary rounded-lg animate-pulse" />)
                  ) : contents.length > 0 ? (
                    contents.map((content) => (
                      <div
                        key={content._id}
                        className="overflow-hidden bg-card border border-border/50 rounded-lg hover:border-primary/50 hover:shadow-lg transition-all group cursor-pointer"
                      >
                        <div className="relative h-48 bg-secondary overflow-hidden">
                          <img
                            src="/content-creation-process.png"
                            alt={content.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-3 left-3">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary text-primary-foreground">
                              {content.type || "Bookmark"}
                            </span>
                          </div>
                        </div>

                        <div className="p-4">
                          <h3 className="font-semibold text-foreground line-clamp-2 mb-3 group-hover:text-primary transition-colors">
                            {content.title}
                          </h3>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {content.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-secondary text-muted-foreground"
                              >
                                {tag}
                              </span>
                            ))}
                            {content.tags.length > 2 && (
                              <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-secondary text-muted-foreground">
                                +{content.tags.length - 2}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-muted-foreground">
                            {new Date(content.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full border border-border/50 bg-card/50 p-12 flex flex-col items-center justify-center text-center rounded-lg">
                      <div className="text-4xl mb-4">🔍</div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">No content found</h3>
                      <p className="text-muted-foreground">Try adjusting your search filters or add new content</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
