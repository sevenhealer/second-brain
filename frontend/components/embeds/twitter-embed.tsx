"use client"

import { useEffect, useRef } from "react"

interface TwitterEmbedProps {
  tweetId: string
}

export function TwitterEmbed({ tweetId }: TwitterEmbedProps) {
  const embedRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.twttr) {
      window.twttr.widgets.load(embedRef.current)
    } else {
      const script = document.createElement("script")
      script.src = "https://platform.twitter.com/widgets.js"
      script.async = true
      script.charset = "utf-8"
      document.body.appendChild(script)
    }
  }, [tweetId])

  return (
    <div ref={embedRef} className="flex justify-center">
      <blockquote className="twitter-tweet" data-theme="dark">
        <a href={`https://twitter.com/x/status/${tweetId}`}>Loading tweet...</a>
      </blockquote>
    </div>
  )
}
