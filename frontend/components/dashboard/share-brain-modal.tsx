"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useShareBrain } from "@/hooks/use-share-brain"
import { Loader2, Copy, Check, Trash2 } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"

interface ShareBrainModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ShareBrainModal({ isOpen, onClose }: ShareBrainModalProps) {
  const queryClient = useQueryClient()
  const shareMutation = useShareBrain()
  const [shareHash, setShareHash] = useState<string | null>(null)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (isOpen) {
      const stored = localStorage.getItem("share-hash")
      if (stored) {
        setShareHash(stored)
      }
    }
  }, [isOpen])

  const handleCreateShare = async () => {
    try {
      const result = await shareMutation.mutateAsync(true)
      const hash = result.data.hash
      setShareHash(hash)
      localStorage.setItem("share-hash", hash)
    } catch (error) {
      console.error("Failed to create share link:", error)
    }
  }

  const handleCopyLink = async () => {
    if (!shareHash) return
    const link = `${window.location.origin}/share/${shareHash}`
    try {
      await navigator.clipboard.writeText(link)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const handleRemoveShare = async () => {
    try {
      await shareMutation.mutateAsync(false)
      setShareHash(null)
      localStorage.removeItem("share-hash")
      queryClient.invalidateQueries({ queryKey: ["shareLink"] })
    } catch (error) {
      console.error("Failed to remove share:", error)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border/50 text-foreground">
        <DialogHeader>
          <DialogTitle>Share Your Second Brain</DialogTitle>
          <DialogDescription>
            {shareHash
              ? "Anyone with this link can view all your saved content publicly."
              : "Create a public link to share your entire content collection with others."}
          </DialogDescription>
        </DialogHeader>

        {!shareHash ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Your brain will be visible to anyone with the link. You can remove the share anytime.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={onClose} className="border-border/50 bg-transparent">
                Cancel
              </Button>
              <Button
                onClick={handleCreateShare}
                disabled={shareMutation.isPending}
                className="bg-gradient-to-r from-primary to-accent"
              >
                {shareMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {shareMutation.isPending ? "Creating..." : "Share My Brain"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-secondary rounded-lg border border-border/50">
              <p className="text-xs text-muted-foreground mb-2">Share Link</p>
              <div className="flex gap-2">
                <Input
                  value={`${window.location.origin}/share/${shareHash}`}
                  readOnly
                  className="bg-background border-border/50 text-sm"
                />
                <Button size="sm" onClick={handleCopyLink} className="bg-primary hover:bg-primary/90">
                  {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                variant="destructive"
                onClick={handleRemoveShare}
                disabled={shareMutation.isPending}
                className="gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Stop Sharing
              </Button>
              <Button variant="outline" onClick={onClose} className="border-border/50 bg-transparent">
                Done
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
