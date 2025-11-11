"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { TopNav } from "@/components/dashboard/top-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Plus, Trash2 } from "lucide-react"

interface Tag {
  id: string
  name: string
  color: string
  count: number
}

export default function TagsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [tags, setTags] = useState<Tag[]>([
    { id: "1", name: "React", color: "bg-blue-500", count: 5 },
    { id: "2", name: "Web Dev", color: "bg-purple-500", count: 8 },
    { id: "3", name: "TypeScript", color: "bg-cyan-500", count: 3 },
    { id: "4", name: "Next.js", color: "bg-gray-800", count: 4 },
    { id: "5", name: "Tutorial", color: "bg-orange-500", count: 6 },
  ])
  const [newTagName, setNewTagName] = useState("")
  const [newTagColor, setNewTagColor] = useState("bg-blue-500")

  const colors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-500",
    "bg-blue-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-gray-500",
  ]

  const handleAddTag = () => {
    if (newTagName.trim()) {
      setTags([
        ...tags,
        {
          id: Date.now().toString(),
          name: newTagName,
          color: newTagColor,
          count: 0,
        },
      ])
      setNewTagName("")
      setNewTagColor("bg-blue-500")
    }
  }

  const handleDeleteTag = (id: string) => {
    setTags(tags.filter((tag) => tag.id !== id))
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground">Tags</h1>
                <p className="text-muted-foreground mt-2">Organize your content with custom tags</p>
              </div>

              {/* Add New Tag Section */}
              <Card className="bg-card border-border/50 p-6 mb-8">
                <h2 className="text-lg font-semibold text-foreground mb-4">Create New Tag</h2>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <Input
                        placeholder="Enter tag name..."
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                        className="bg-secondary border-border/50"
                        onKeyPress={(e) => e.key === "Enter" && handleAddTag()}
                      />
                    </div>

                    <div className="flex gap-2">
                      {colors.map((color) => (
                        <button
                          key={color}
                          className={`w-8 h-8 rounded-full ${color} transition-transform hover:scale-110 ${
                            newTagColor === color ? "ring-2 ring-offset-2 ring-offset-card ring-foreground" : ""
                          }`}
                          onClick={() => setNewTagColor(color)}
                        />
                      ))}
                    </div>

                    <Button onClick={handleAddTag} className="bg-gradient-to-r from-primary to-accent hover:opacity-90">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Tag
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Tags Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tags.map((tag) => (
                  <Card
                    key={tag.id}
                    className="bg-card border-border/50 p-4 hover:border-primary/50 transition-all group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`w-4 h-4 rounded-full ${tag.color}`} />
                        <h3 className="font-semibold text-foreground">{tag.name}</h3>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-secondary">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card border-border/50">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-foreground">Delete Tag</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete the tag "{tag.name}"? This will not delete the associated
                              content.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <div className="flex gap-3">
                            <AlertDialogCancel className="border-border/50">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteTag(tag.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </div>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      {tag.count} item{tag.count !== 1 ? "s" : ""}
                    </div>
                  </Card>
                ))}
              </div>

              {tags.length === 0 && (
                <Card className="border-border/50 bg-card/50 p-12 flex flex-col items-center justify-center text-center">
                  <div className="text-4xl mb-4">🏷️</div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">No tags yet</h3>
                  <p className="text-muted-foreground">Create tags to organize your content better</p>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
