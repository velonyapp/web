"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Plus } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

function focusNewAgentInput() {
  const input = document.querySelector<HTMLInputElement>(
    "[data-new-agent-input]"
  )
  input?.focus()
}

type NewAgentButtonProps = {
  variant?: "sidebar-create" | "empty"
  className?: string
}

export function NewAgentButton({
  variant = "sidebar-create",
  className,
}: NewAgentButtonProps) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const isNewAgent = pathname === "/a/new"

  function handleClick(event: React.MouseEvent<HTMLElement>) {
    event.stopPropagation()

    if (isMobile) {
      setOpenMobile(false)
    }

    if (isNewAgent) {
      event.preventDefault()
      requestAnimationFrame(() => {
        focusNewAgentInput()
      })
    }
  }

  if (variant === "empty") {
    return (
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link href="/a/new" />}
        onClick={handleClick}
        className={cn("mt-1 cursor-pointer", className)}
      >
        <Plus />
        New agent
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
            aria-label="New agent"
            nativeButton={false}
            render={<Link href="/a/new" />}
            onClick={handleClick}
            className={cn(
              "shrink-0 cursor-pointer border-input bg-input/20 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:bg-input/30 dark:hover:bg-sidebar-accent",
              className
            )}
          />
        }
      >
        <Plus />
        <span className="sr-only">New agent</span>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="end" hidden={isMobile}>
        New agent
      </TooltipContent>
    </Tooltip>
  )
}
