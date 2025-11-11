"use client"

import type { URLMetadata } from "@/lib/types"

interface GenericEmbedProps {
  metadata: URLMetadata
}

export function GenericEmbed({ metadata }: GenericEmbedProps) {
  if (!metadata.image && !metadata.description) {
    return null
  }

  return (
    <a
      href={metadata.embedUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block hover:opacity-80 transition-opacity h-48 w-full"
    >
      <div className="flex gap-4 p-4 border border-border/50 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors h-full">
        {metadata.image && (
          <img
            src={metadata.image || "/placeholder.svg"}
            alt={metadata.title}
            className="w-32 h-32 object-cover rounded flex-shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground line-clamp-2">{metadata.title}</h3>
          {metadata.description && (
            <p className="text-muted-foreground text-sm line-clamp-2 mt-1">{metadata.description}</p>
          )}
          <p className="text-muted-foreground text-xs mt-2">🔗 {new URL(metadata.embedUrl).hostname}</p>
        </div>
      </div>
    </a>
  )
}
