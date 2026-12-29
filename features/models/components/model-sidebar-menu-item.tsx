"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

import { SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { TouchRipple } from "@/components/ui/touch-ripple"
import {
  ModelAvatar,
  ModelAvatarSkeleton,
} from "@/features/models/components/model-avatar"
import type { Model } from "@/types/model"

type ModelSidebarMenuItemProps = React.ComponentProps<
  typeof SidebarMenuItem
> & {
  model: Model
}

export function ModelSidebarMenuItem({
  model,
  className,
  ...props
}: ModelSidebarMenuItemProps) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const isActive = pathname === `/m/${model.id}`
  const description = model.description.trim()

  return (
    <SidebarMenuItem
      data-flip-id={model.id}
      className={cn("border-b bg-sidebar last:border-b-0", className)}
      {...props}
    >
      <Link
        href={`/m/${model.id}`}
        aria-current={isActive ? "page" : undefined}
        onClick={() => {
          if (isMobile) {
            setOpenMobile(false)
          }
        }}
        className={cn(
          "relative flex w-full max-w-full min-w-0 items-start gap-2 overflow-hidden p-4 text-sm leading-tight transition-colors select-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground pointer-coarse:[-webkit-tap-highlight-color:transparent] pointer-coarse:[-webkit-touch-callout:none]",
          isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
        )}
      >
        <ModelAvatar model={model} />

        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col items-start self-stretch",
            description ? "justify-between" : "justify-center"
          )}
        >
          <p
            className={cn(
              "w-full min-w-0 truncate",
              isActive && "font-medium"
            )}
          >
            {model.displayName}
          </p>

          {description && (
            <p className="w-full min-w-0 truncate text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <TouchRipple />
      </Link>
    </SidebarMenuItem>
  )
}

export function ModelSidebarMenuItemSkeleton({
  className,
  ...props
}: React.ComponentProps<typeof SidebarMenuItem>) {
  return (
    <SidebarMenuItem
      className={cn(
        "flex w-full max-w-full min-w-0 items-start gap-2 overflow-hidden border-b p-4 text-sm leading-tight last:border-b-0",
        className
      )}
      {...props}
    >
      <ModelAvatarSkeleton />

      <div className="flex min-w-0 flex-1 flex-col items-start justify-between self-stretch">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
      </div>
    </SidebarMenuItem>
  )
}
