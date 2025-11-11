"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { TopNav } from "@/components/dashboard/top-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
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
import { Loader2 } from "lucide-react"

export default function SettingsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState({
    email: "user@example.com",
    username: "johndoe",
    theme: "dark",
    notifications: true,
    emailDigest: false,
    aiFeatures: true,
    privateProfile: false,
  })

  const handleSettingChange = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const handleSaveSettings = async () => {
    setLoading(true)
    // TODO: Implement API call to save settings
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8">
            <div className="max-w-3xl mx-auto">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground">Settings</h1>
                <p className="text-muted-foreground mt-2">Manage your account and preferences</p>
              </div>

              {/* Account Settings */}
              <Card className="bg-card border-border/50 p-6 mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Account Settings</h2>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="username" className="text-foreground">
                      Username
                    </Label>
                    <Input
                      id="username"
                      value={settings.username}
                      onChange={(e) => handleSettingChange("username", e.target.value)}
                      className="mt-2 bg-secondary border-border/50"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-foreground">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={settings.email}
                      onChange={(e) => handleSettingChange("email", e.target.value)}
                      className="mt-2 bg-secondary border-border/50"
                    />
                  </div>

                  <div>
                    <Label htmlFor="theme" className="text-foreground">
                      Theme
                    </Label>
                    <Select value={settings.theme} onValueChange={(value) => handleSettingChange("theme", value)}>
                      <SelectTrigger className="mt-2 bg-secondary border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="auto">Auto (System)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator className="bg-border/50" />

                  <Button
                    onClick={handleSaveSettings}
                    disabled={loading}
                    className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
                  >
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </Card>

              {/* Preferences */}
              <Card className="bg-card border-border/50 p-6 mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Preferences</h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-foreground">Push Notifications</Label>
                      <p className="text-sm text-muted-foreground mt-1">Receive notifications for new updates</p>
                    </div>
                    <Switch
                      checked={settings.notifications}
                      onCheckedChange={(value) => handleSettingChange("notifications", value)}
                    />
                  </div>

                  <Separator className="bg-border/50" />

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-foreground">Email Digest</Label>
                      <p className="text-sm text-muted-foreground mt-1">Weekly summary of your saved content</p>
                    </div>
                    <Switch
                      checked={settings.emailDigest}
                      onCheckedChange={(value) => handleSettingChange("emailDigest", value)}
                    />
                  </div>

                  <Separator className="bg-border/50" />

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-foreground">AI Features</Label>
                      <p className="text-sm text-muted-foreground mt-1">Enable AI-powered content analysis</p>
                    </div>
                    <Switch
                      checked={settings.aiFeatures}
                      onCheckedChange={(value) => handleSettingChange("aiFeatures", value)}
                    />
                  </div>

                  <Separator className="bg-border/50" />

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-foreground">Private Profile</Label>
                      <p className="text-sm text-muted-foreground mt-1">Keep your content private</p>
                    </div>
                    <Switch
                      checked={settings.privateProfile}
                      onCheckedChange={(value) => handleSettingChange("privateProfile", value)}
                    />
                  </div>
                </div>
              </Card>

              {/* Danger Zone */}
              <Card className="bg-card border-border/50 p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Danger Zone</h2>

                <div className="space-y-4">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="border-destructive/50 text-destructive hover:bg-destructive/10 bg-transparent"
                      >
                        Delete Account
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-card border-border/50">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-foreground">Delete Account</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete your account and all associated
                          data.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <div className="flex gap-3">
                        <AlertDialogCancel className="border-border/50">Cancel</AlertDialogCancel>
                        <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </div>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
