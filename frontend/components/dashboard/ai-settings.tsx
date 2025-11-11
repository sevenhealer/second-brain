"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Zap } from "lucide-react"
import { useBatchEmbeddings } from "@/hooks/use-ai"
import { useContents } from "@/hooks/use-contents"
import { useToast } from "@/hooks/use-toast"

export function AISettings() {
  const { data: contents } = useContents()
  const { mutate: generateEmbeddings, isPending } = useBatchEmbeddings()
  const { toast } = useToast()
  const [processed, setProcessed] = useState(0)

  const total = contents?.length || 0
  const percentage = total > 0 ? Math.round((processed / total) * 100) : 0

  const handleGenerateEmbeddings = () => {
    generateEmbeddings(undefined, {
      onSuccess: (data) => {
        setProcessed(data.processed)
        toast({
          title: "Success!",
          description: `Generated ${data.processed} embeddings successfully.`,
        })
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to generate embeddings. Please try again.",
          variant: "destructive",
        })
      },
    })
  }

  return (
    <Card className="border-border/50 p-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            AI Features
          </h3>
          <p className="text-sm text-muted-foreground">Manage AI-powered features for your content</p>
        </div>

        <div className="bg-secondary/50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-foreground">Embeddings Status</span>
            <Badge variant="outline">
              {processed} / {total}
            </Badge>
          </div>
          <div className="w-full bg-secondary rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-primary to-accent h-full rounded-full transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">{percentage}% Complete</p>
        </div>

        <Button
          onClick={handleGenerateEmbeddings}
          disabled={isPending}
          className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Embeddings...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Generate Embeddings for All Content
            </>
          )}
        </Button>

        <div className="text-xs text-muted-foreground bg-secondary/50 p-3 rounded">
          <p className="font-medium mb-1">What are embeddings?</p>
          <p>
            Embeddings enable AI semantic search to find content by meaning, not just keywords. Generate them once to
            unlock intelligent search capabilities.
          </p>
        </div>
      </div>
    </Card>
  )
}
