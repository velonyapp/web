"use client"

import * as React from "react"
import { VelonYWordmark } from "@/components/brand/velony-logo"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { ConversationSidebarMenu } from "@/features/conversations/components/conversation-sidebar-menu"

export function ConversationSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const viewportRef = React.useRef<HTMLDivElement>(null)

  return (
    <Sidebar collapsible="none" className="min-w-0 flex-1" {...props}>
      <SidebarHeader className="gap-3.5 border-b p-4">
        <div className="flex w-full items-center justify-between">
          <VelonYWordmark
            role="img"
            aria-label="VelonY"
            className="h-6 w-auto"
          />
          <SidebarTrigger className="cursor-pointer" />
        </div>
      </SidebarHeader>
      <SidebarContent ref={viewportRef}>
        <ConversationSidebarMenu viewportRef={viewportRef} />
      </SidebarContent>
    </Sidebar>
  )
}
