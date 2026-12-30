"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Link2,
  MoreHorizontal,
  RotateCw,
  UserX,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FieldError } from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
} from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { AgentAvatar } from "@/features/agents/components/agent-avatar"
import { useCreateUserAgent } from "@/features/agents/hooks/use-create-user-agent"
import { useDeleteUserAgent } from "@/features/agents/hooks/use-delete-user-agent"
import { useSyncUserAgent } from "@/features/agents/hooks/use-sync-user-agent"
import { useUserAgent } from "@/features/agents/hooks/use-user-agent"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"
import { useUser } from "@/features/conversations/hooks/use-user"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { useMe } from "@/hooks/use-me"
import type { Agent } from "@/types/agent"
import type { ConversationAgent } from "@/types/conversation-agent"

const addedTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
})

export function ConversationAgentPopover({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<Element | undefined>(undefined)

  React.useEffect(() => {
    if (!open) return

    const closeOnScroll = (event: Event) => {
      const target = event.target
      if (
        target === window ||
        (target instanceof Node && target.contains(triggerRef.current ?? null))
      ) {
        setOpen(false)
      }
    }
    window.addEventListener("scroll", closeOnScroll, {
      capture: true,
      passive: true,
    })
    return () => window.removeEventListener("scroll", closeOnScroll, true)
  }, [open])

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen, details) => {
        triggerRef.current = details.trigger
        setOpen(nextOpen)
      }}
    >
      {children}
    </Popover>
  )
}

type ConversationAgentPopoverContentProps = Omit<
  React.ComponentProps<typeof PopoverContent>,
  "children"
> & {
  agent: Agent
  conversationAgent: ConversationAgent
}

export function ConversationAgentPopoverContent({
  agent,
  conversationAgent,
  className,
  ...props
}: ConversationAgentPopoverContentProps) {
  return (
    <PopoverContent
      className={cn(
        "w-72 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0",
        className
      )}
      {...props}
    >
      <ConversationAgentPopoverBody
        agent={agent}
        conversationAgent={conversationAgent}
      />
    </PopoverContent>
  )
}

function ConversationAgentPopoverBody({
  agent,
  conversationAgent,
}: {
  agent: Agent
  conversationAgent: ConversationAgent
}) {
  const { data: me } = useMe()
  const { canManageAgents, requestRemoveAgent } = useConversationActions()
  const { copy, copied } = useCopyToClipboard()
  const [saveError, setSaveError] = React.useState<string | null>(null)

  const isOwner = agent.userId === me.id
  const ownerIds = React.useMemo(
    () => (!isOwner && agent.userId ? [agent.userId] : []),
    [isOwner, agent.userId]
  )
  useSyncUsers(ownerIds)
  const { data: ownerUser } = useUser(ownerIds[0] ?? "")

  const userAgentSync = useSyncUserAgent(agent.id, !isOwner)
  const { data: userAgent } = useUserAgent(agent.id)
  const createUserAgentMutation = useCreateUserAgent()
  const deleteUserAgentMutation = useDeleteUserAgent()

  const saveState: "pending" | "error" | "saved" | "unsaved" = !userAgent
    ? userAgentSync.isError
      ? "error"
      : "pending"
    : userAgent.state === "pending"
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

  const trimmedDescription = agent.description.trim()

  function handleCopyLink() {
    if (typeof window === "undefined") return
    void copy(`${window.location.origin}/a/${agent.id}`)
  }

  async function handleToggleSave() {
    if (isOwner || isSaving || saveState === "pending") return

    setSaveError(null)
    try {
      if (saveState === "saved" && userAgent?.state === "ready") {
        await deleteUserAgentMutation.mutateAsync(userAgent.id)
      } else if (saveState === "unsaved") {
        await createUserAgentMutation.mutateAsync(agent.id)
      }
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : saveState === "saved"
            ? "Failed to unsave agent."
            : "Failed to save agent."
      )
    }
  }

  return (
    <>
      <div className="space-y-3 p-3.5">
        <div className="flex items-start gap-3">
          <AgentAvatar agent={agent} size="lg" />

          <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
            <div className="flex items-center justify-between gap-1">
              <PopoverTitle className="min-w-0 truncate">
                {agent.alias}
              </PopoverTitle>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`More actions for ${agent.alias}`}
                      className="shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
                    />
                  }
                >
                  <MoreHorizontal />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  side="bottom"
                  className="w-auto"
                >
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
                        onClick={() =>
                          requestRemoveAgent(conversationAgent, agent)
                        }
                      >
                        <UserX />
                        Remove
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {creatorLabel && (
              <p className="truncate text-xs text-muted-foreground">
                {creatorLabel}
              </p>
            )}
          </div>
        </div>

        {trimmedDescription && (
          <PopoverDescription className="line-clamp-3 text-xs leading-relaxed wrap-anywhere whitespace-pre-wrap">
            {trimmedDescription}
          </PopoverDescription>
        )}

        <p className="truncate text-xs text-muted-foreground">
          Added {addedTimeFormatter.format(conversationAgent.createTime)}
        </p>

        {saveError && <FieldError role="alert">{saveError}</FieldError>}
      </div>

      <div className="flex items-center gap-2 border-t bg-muted/20 p-2">
        {!isOwner &&
          (saveState === "pending" ? (
            <Skeleton className="h-7 flex-1 rounded-md" />
          ) : saveState === "error" ? (
            <Button
              type="button"
              variant="secondary"
              size="default"
              disabled={userAgentSync.isFetching}
              className="flex-1 cursor-pointer"
              onClick={() => void userAgentSync.refetch()}
            >
              <RotateCw />
              Retry
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              size="default"
              disabled={isSaving}
              aria-label={isSaved ? "Unsave agent" : "Save agent"}
              aria-pressed={isSaved}
              className="flex-1 cursor-pointer"
              onClick={() => void handleToggleSave()}
            >
              <Bookmark className={cn(isSaved && "fill-current")} />
              {isSaved ? "Saved" : "Save"}
            </Button>
          ))}

        <Button
          variant="secondary"
          size="default"
          className="flex-1 cursor-pointer"
          nativeButton={false}
          render={<Link href={`/a/${agent.id}`} />}
        >
          View agent
          <ArrowUpRight />
        </Button>
      </div>
    </>
  )
}
