"use client"

import * as React from "react"
import { cn } from "cn"

import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"

export function SidebarOpenTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof SidebarTrigger>) {
  const { open, isMobile } = useSidebar()

  if (!isMobile && open) {
    return null
  }

  return (
    <SidebarTrigger
      className={cn("shrink-0 cursor-pointer", className)}
      onClick={(event) => {
        event.stopPropagation()
        onClick?.(event)
      }}
      {...props}
    />
  )
}
