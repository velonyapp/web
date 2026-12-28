"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SquarePen } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

function focusNewConversationInput() {
  const input = document.querySelector<HTMLTextAreaElement>(
    "[data-new-conversation-input]"
  )
  input?.focus()
}

type NewConversationButtonProps = {
  variant?: "sidebar-compose" | "empty"
  className?: string
}

export function NewConversationButton({
  variant = "sidebar-compose",
  className,
}: NewConversationButtonProps) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const isNewConversation = pathname === "/"

  function handleClick(event: React.MouseEvent<HTMLElement>) {
    event.stopPropagation()

    if (isMobile) {
      setOpenMobile(false)
    }

    if (isNewConversation) {
      event.preventDefault()
      requestAnimationFrame(() => {
        focusNewConversationInput()
      })
    }
  }

  if (variant === "empty") {
    return (
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link href="/" />}
        onClick={handleClick}
        className={cn("mt-1 cursor-pointer", className)}
      >
        <SquarePen />
        Start a conversation
      </Button>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            aria-label="New conversation"
            nativeButton={false}
            render={<Link href="/" />}
            onClick={handleClick}
            className={cn(
              "shrink-0 cursor-pointer border-input bg-input/20 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:bg-input/30 dark:hover:bg-sidebar-accent",
              className
            )}
          />
        }
      >
        <SquarePen />
        <span className="sr-only">New conversation</span>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="end" hidden={isMobile}>
        New conversation
      </TooltipContent>
    </Tooltip>
  )
}
