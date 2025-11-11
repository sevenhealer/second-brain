"use client"

import { useURLMetadata } from "@/hooks/use-metadata"
import { Skeleton } from "@/components/ui/skeleton"
import { GenericEmbed } from "@/components/embeds/generic-embed"

interface URLPreviewProps {
  url: string
}

export function URLPreview({ url }: URLPreviewProps) {
  const { data: metadata, isLoading } = useURLMetadata(url)

  if (!url) return null

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
    )
  }

  if (!metadata) return null

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">Preview:</p>
      <GenericEmbed metadata={metadata} />
    </div>
  )
}
