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

function focusNewModelInput() {
  const input = document.querySelector<HTMLInputElement>(
    "[data-new-model-input]"
  )
  input?.focus()
}

type NewModelButtonProps = {
  variant?: "sidebar-create" | "empty"
  className?: string
}

export function NewModelButton({
  variant = "sidebar-create",
  className,
}: NewModelButtonProps) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const isNewModel = pathname === "/m/new"

  function handleClick(event: React.MouseEvent<HTMLElement>) {
    event.stopPropagation()

    if (isMobile) {
      setOpenMobile(false)
    }

    if (isNewModel) {
      event.preventDefault()
      requestAnimationFrame(() => {
        focusNewModelInput()
      })
    }
  }

  if (variant === "empty") {
    return (
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link href="/m/new" />}
        onClick={handleClick}
        className={cn("mt-1 cursor-pointer", className)}
      >
        <Plus />
        New model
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
            aria-label="New model"
            nativeButton={false}
            render={<Link href="/m/new" />}
            onClick={handleClick}
            className={cn(
              "shrink-0 cursor-pointer border-input bg-input/20 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:bg-input/30 dark:hover:bg-sidebar-accent",
              className
            )}
          />
        }
      >
        <Plus />
        <span className="sr-only">New model</span>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="end" hidden={isMobile}>
        New model
      </TooltipContent>
    </Tooltip>
  )
}
