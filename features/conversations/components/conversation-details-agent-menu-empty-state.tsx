"use client"

import * as React from "react"
import { Bot, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SubSidebarMenuItem } from "@/components/ui/sub-sidebar"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import { cn } from "@/lib/utils"

type ConversationDetailsAgentMenuEmptyStateProps = React.ComponentProps<
  typeof SubSidebarMenuItem
>

export function ConversationDetailsAgentMenuEmptyState({
  className,
  ...props
}: ConversationDetailsAgentMenuEmptyStateProps) {
  const { canManageAgents, openAddAgent } = useConversationActions()

  return (
    <SubSidebarMenuItem
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-3 py-8 text-center",
        className
      )}
      {...props}
    >
      <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
        <Bot className="size-4" />
      </div>
      <div className="space-y-0.5">
        <p className="text-xs font-medium text-foreground">No agents yet</p>
        <p className="text-xs text-muted-foreground">
          {canManageAgents
            ? "Add an agent from your library to join this conversation."
            : "No agents have been added to this conversation."}
        </p>
      </div>
      {canManageAgents && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-1 cursor-pointer"
          onClick={openAddAgent}
        >
          <Plus />
          Add
        </Button>
      )}
    </SubSidebarMenuItem>
  )
}
