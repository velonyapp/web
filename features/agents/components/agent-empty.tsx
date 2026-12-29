"use client"

import Link from "next/link"
import { BotIcon, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SidebarOpenTrigger } from "@/features/app/sidebar-open-trigger"

export function AgentEmpty() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
      <SidebarOpenTrigger className="absolute top-3 left-3" />

      <div className="flex max-w-sm flex-col items-center gap-4">
        <div className="flex size-12 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <BotIcon className="size-6" />
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">Agents</h1>
          <p className="text-sm text-muted-foreground">
            Select an agent from the sidebar or create a new one.
          </p>
        </div>

        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/a/new" />}
          className="cursor-pointer"
        >
          <Plus />
          New agent
        </Button>
      </div>
    </div>
  )
}
