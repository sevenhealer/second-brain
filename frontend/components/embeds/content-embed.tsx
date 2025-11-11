"use client"

import type { Content } from "@/lib/types"
import { YouTubeEmbed } from "./youtube-embed"
import { TwitterEmbed } from "./twitter-embed"
import { GenericEmbed } from "./generic-embed"

function extractYouTubeId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
  const match = url.match(regExp)
  return match && match[2].length === 11 ? match[2] : null
}

function extractTweetId(url: string): string | null {
  const match = url.match(/(?:https?:\/\/)?(?:www\.)?(?:x|twitter)\.com\/\w+\/status\/(\d+)/)
  return match ? match[1] : null
}

interface ContentEmbedProps {
  content: Content
}

export function ContentEmbed({ content }: ContentEmbedProps) {
  const { metadata, link, type } = content

  // YouTube video
  if (type === "video" || metadata?.embedType === "youtube") {
    const videoId = extractYouTubeId(link)
    return videoId ? <YouTubeEmbed url={link} videoId={videoId} /> : null
  }

  // Twitter/X tweet
  if (type === "tweet" || metadata?.embedType === "twitter") {
    const tweetId = extractTweetId(link)
    return tweetId ? <TwitterEmbed tweetId={tweetId} /> : null
  }

  // Generic embed with metadata
  if (metadata) {
    return <GenericEmbed metadata={metadata} />
  }

  return null
}
