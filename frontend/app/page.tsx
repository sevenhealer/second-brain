"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <div className="mb-6">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4">
            SecondBrain
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Save, organize, and search your thoughts from anywhere on the web with AI-powered insights
          </p>
        </div>

        <div className="flex gap-4 justify-center">
          <Link href="/auth/sign-up">
            <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:opacity-90">
              Get Started
            </Button>
          </Link>
          <Link href="/auth/sign-in">
            <Button size="lg" variant="outline">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
