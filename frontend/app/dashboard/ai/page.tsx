"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { TopNav } from "@/components/dashboard/top-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Loader2 } from "lucide-react"
import { useAskAI } from "@/hooks/use-ai"

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

const suggestedQuestions = [
  "What tutorials do I have saved?",
  "Summarize my React resources",
  "Show me machine learning content",
  "What did I save recently?",
]

export default function AIAssistantPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "assistant",
      content:
        "Hello! I'm your SecondBrain AI Assistant. I can help you analyze, summarize, and extract insights from your saved content. What would you like to know?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)
  const { mutate: askAI, isPending: isLoading } = useAskAI()

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const question = input
    setInput("")

    askAI(question, {
      onSuccess: (answer) => {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content: answer,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])
      },
      onError: () => {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content: "Sorry, I encountered an error processing your question. Please try again.",
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      },
    })
  }

  const handleSuggestedQuestion = (question: string) => {
    setInput(question)
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="max-w-4xl mx-auto p-6 md:p-8 space-y-6">
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-foreground">🤖 AI Assistant</h1>
                  <p className="text-muted-foreground mt-2">Ask questions about your saved content</p>
                </div>

                {/* Suggested questions */}
                {messages.length === 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <p className="col-span-full text-sm text-muted-foreground font-medium mb-2">Suggested questions:</p>
                    {suggestedQuestions.map((question) => (
                      <Button
                        key={question}
                        variant="outline"
                        className="justify-start text-left h-auto py-3 px-4 text-sm border-border/50 hover:bg-secondary bg-transparent"
                        onClick={() => handleSuggestedQuestion(question)}
                      >
                        {question}
                      </Button>
                    ))}
                  </div>
                )}

                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <Card
                        className={`max-w-xl border-border/50 ${
                          message.type === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-foreground"
                        }`}
                      >
                        <div className="p-4">
                          <p className="text-sm">{message.content}</p>
                          <p
                            className={`text-xs mt-2 ${message.type === "user" ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                          >
                            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </Card>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex justify-start">
                      <Card className="bg-secondary border-border/50 p-4">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          <p className="text-sm text-muted-foreground">AI is thinking...</p>
                        </div>
                      </Card>
                    </div>
                  )}

                  <div ref={scrollRef} />
                </div>
              </div>
            </ScrollArea>
          </div>

          {/* Input Area */}
          <div className="border-t border-border/50 bg-card/50 backdrop-blur-sm p-6">
            <div className="max-w-4xl mx-auto">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <Input
                  placeholder="Ask me anything about your content..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isLoading}
                  className="bg-secondary border-border/50"
                />
                <Button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
