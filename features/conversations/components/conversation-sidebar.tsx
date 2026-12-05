"use client"

import * as React from "react"
import Image from "next/image"

import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar"
import { ConversationSidebarMenu } from "@/features/conversations/components/conversation-sidebar-menu"

export function ConversationSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const viewportRef = React.useRef<HTMLDivElement>(null)

  return (
    <Sidebar collapsible="none" className="min-w-0 flex-1" {...props}>
      <SidebarHeader className="gap-3.5 border-b p-4">
        <div className="flex w-full items-center justify-between">
          <Image
            src="/images/velony-wordmark.png"
            alt="VelonY"
            width={1014}
            height={243}
            className="h-6 w-auto"
            priority
            unoptimized
          />
        </div>
      </SidebarHeader>
      <SidebarContent ref={viewportRef}>
        <ConversationSidebarMenu viewportRef={viewportRef} />
      </SidebarContent>
    </Sidebar>
  )
}
