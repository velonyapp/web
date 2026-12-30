"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  Link2,
  UserX,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import {
  SubSidebarMenuButton,
  SubSidebarMenuItem,
} from "@/components/ui/sub-sidebar"
import {
  AgentAvatar,
  AgentAvatarSkeleton,
} from "@/features/agents/components/agent-avatar"
import { useAgent } from "@/features/agents/hooks/use-agent"
import { useCreateUserAgent } from "@/features/agents/hooks/use-create-user-agent"
import { useDeleteUserAgent } from "@/features/agents/hooks/use-delete-user-agent"
import { useSyncUserAgent } from "@/features/agents/hooks/use-sync-user-agent"
import { useUserAgent } from "@/features/agents/hooks/use-user-agent"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import {
  ConversationAgentPopover,
  ConversationAgentPopoverContent,
} from "@/features/conversations/components/conversation-agent-popover"
import { useUser } from "@/features/conversations/hooks/use-user"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { useMe } from "@/hooks/use-me"
import { isCoarsePointer } from "@/lib/device"
import type { Agent } from "@/types/agent"
import type { ConversationAgent } from "@/types/conversation-agent"

type ConversationDetailsAgentMenuItemProps = React.ComponentProps<
  typeof SubSidebarMenuItem
> & {
  conversationAgent: ConversationAgent
}

export function ConversationDetailsAgentMenuItem({
  conversationAgent,
  className,
  ...props
}: ConversationDetailsAgentMenuItemProps) {
  const { data: agent } = useAgent(conversationAgent.agentId)

  if (agent?.state === "missing") return null

  if (!agent || agent.state === "pending") {
    return (
      <ConversationDetailsAgentMenuItemSkeleton
        className={className}
        {...props}
      />
    )
  }

  return (
    <SubSidebarMenuItem className={cn("min-w-0", className)} {...props}>
      <ConversationDetailsAgentRow
        conversationAgent={conversationAgent}
        agent={agent}
      />
    </SubSidebarMenuItem>
  )
}

function ConversationDetailsAgentRow({
  conversationAgent,
  agent,
}: {
  conversationAgent: ConversationAgent
  agent: Agent
}) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [contextMenuOpen, setContextMenuOpen] = React.useState(false)
  const { data: me } = useMe()
  const isOwner = agent.userId === me.id
  const { data: ownerUser } = useUser(!isOwner ? agent.userId : "")
  const { canManageAgents, requestRemoveAgent } = useConversationActions()
  const { copy, copied } = useCopyToClipboard()

  useSyncUserAgent(agent.id, !isOwner && (menuOpen || contextMenuOpen))
  const { data: userAgent } = useUserAgent(agent.id)
  const createUserAgentMutation = useCreateUserAgent()
  const deleteUserAgentMutation = useDeleteUserAgent()

  const saveState: "pending" | "saved" | "unsaved" =
    !userAgent || userAgent.state === "pending"
      ? "pending"
      : userAgent.state === "ready"
        ? "saved"
        : "unsaved"

  const isSaved = saveState === "saved"
  const isSaving =
    createUserAgentMutation.isPending || deleteUserAgentMutation.isPending

  const creatorLabel = isOwner
    ? "Created by you"
    : ownerUser?.state === "ready"
      ? `Created by ${ownerUser.username}`
      : ownerUser?.state === "missing"
        ? "Created by Unknown"
        : null

  const subtitle = agent.description.trim() || creatorLabel

  const handleViewAgent = () => {
    router.push(`/a/${agent.id}`)
  }

  const handleToggleSave = () => {
    if (isOwner || isSaving || saveState === "pending") return
    if (saveState === "saved" && userAgent?.state === "ready") {
      deleteUserAgentMutation.mutate(userAgent.id)
    } else if (saveState === "unsaved") {
      createUserAgentMutation.mutate(agent.id)
    }
  }

  const handleCopyLink = () => {
    if (typeof window === "undefined") return
    void copy(`${window.location.origin}/a/${agent.id}`)
  }

  const handleRemoveAgent = () => {
    requestRemoveAgent(conversationAgent, agent)
  }

  return (
    <ContextMenu
      open={contextMenuOpen}
      onOpenChange={(open) => {
        setContextMenuOpen(open)
        if (open && isCoarsePointer()) {
          navigator.vibrate?.(10)
        }
      }}
    >
      <ContextMenuTrigger
        className="pointer-coarse:[-webkit-tap-highlight-color:transparent] pointer-coarse:[-webkit-touch-callout:none]"
        render={
          <div className="relative">
            <ConversationAgentPopover>
              <PopoverTrigger
                render={
                  <SubSidebarMenuButton className="h-auto cursor-pointer gap-3 py-3 group-has-[[data-slot=agent-actions-trigger][aria-expanded=true]]/sub-sidebar-menu-item:bg-sidebar-accent group-has-[[data-slot=agent-actions-trigger][aria-expanded=true]]/sub-sidebar-menu-item:text-sidebar-accent-foreground group-hover/sub-sidebar-menu-item:bg-sidebar-accent group-hover/sub-sidebar-menu-item:text-sidebar-accent-foreground" />
                }
              >
                <AgentAvatar agent={agent} size="md" />

                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block truncate font-medium">
                    {agent.alias}
                  </span>

                  {subtitle && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {subtitle}
                    </span>
                  )}
                </span>
              </PopoverTrigger>
              <ConversationAgentPopoverContent
                agent={agent}
                conversationAgent={conversationAgent}
                side="left"
                align="start"
              />
            </ConversationAgentPopover>

            <div
              className={cn(
                "absolute top-3 right-2 flex items-center bg-linear-to-r from-transparent via-sidebar-accent via-35% to-sidebar-accent pl-5 transition-opacity duration-150",
                menuOpen
                  ? "opacity-100"
                  : "pointer-events-none opacity-0 group-has-[:focus-visible]/sub-sidebar-menu-item:pointer-events-auto group-has-[:focus-visible]/sub-sidebar-menu-item:opacity-100 group-hover/sub-sidebar-menu-item:pointer-events-auto group-hover/sub-sidebar-menu-item:opacity-100"
              )}
            >
              <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      data-slot="agent-actions-trigger"
                      aria-label={`Actions for ${agent.alias}`}
                      className="h-5 w-6 cursor-pointer text-muted-foreground hover:bg-transparent hover:text-foreground aria-expanded:bg-transparent aria-expanded:text-foreground dark:hover:bg-transparent"
                    />
                  }
                >
                  <ChevronDown className="size-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="bottom" className="w-auto">
                  <DropdownMenuItem
                    className="cursor-pointer whitespace-nowrap"
                    onClick={handleViewAgent}
                  >
                    <ArrowUpRight />
                    View agent
                  </DropdownMenuItem>
                  {!isOwner && (
                    <DropdownMenuItem
                      disabled={saveState === "pending" || isSaving}
                      className="cursor-pointer whitespace-nowrap"
                      onClick={handleToggleSave}
                    >
                      <Bookmark className={cn(isSaved && "fill-current")} />
                      {isSaved ? "Unsave" : "Save"}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    className="cursor-pointer whitespace-nowrap"
                    onClick={handleCopyLink}
                  >
                    {copied ? <Check /> : <Link2 />}
                    {copied ? "Copied" : "Copy link"}
                  </DropdownMenuItem>
                  {canManageAgents && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        className="cursor-pointer whitespace-nowrap"
                        onClick={handleRemoveAgent}
                      >
                        <UserX />
                        Remove
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        }
      />
      <ContextMenuContent>
        <ContextMenuItem onClick={handleViewAgent}>
          <ArrowUpRight />
          View agent
        </ContextMenuItem>
        {!isOwner && (
          <ContextMenuItem
            disabled={saveState === "pending" || isSaving}
            onClick={handleToggleSave}
          >
            <Bookmark className={cn(isSaved && "fill-current")} />
            {isSaved ? "Unsave" : "Save"}
          </ContextMenuItem>
        )}
        <ContextMenuItem onClick={handleCopyLink}>
          {copied ? <Check /> : <Link2 />}
          {copied ? "Copied" : "Copy link"}
        </ContextMenuItem>
        {canManageAgents && (
          <>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive" onClick={handleRemoveAgent}>
              <UserX />
              Remove
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}

export function ConversationDetailsAgentMenuItemSkeleton({
  className,
  ...props
}: React.ComponentProps<typeof SubSidebarMenuItem>) {
  return (
    <SubSidebarMenuItem
      aria-hidden="true"
      className={cn("flex min-w-0 items-center gap-3 px-2 py-3", className)}
      {...props}
    >
      <AgentAvatarSkeleton size="md" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex h-5 items-center">
          <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="flex h-4 items-center">
          <Skeleton className="h-3 w-4/5" />
        </div>
      </div>
    </SubSidebarMenuItem>
  )
}
