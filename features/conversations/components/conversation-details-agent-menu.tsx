"use client"

import * as React from "react"
import { Bot, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SubSidebarMenu, SubSidebarMenuItem } from "@/components/ui/sub-sidebar"
import { useAgents } from "@/features/agents/hooks/use-agents"
import { useSyncAgents } from "@/features/agents/hooks/use-sync-agents"
import { useSyncUserAgents } from "@/features/agents/hooks/use-sync-user-agents"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import {
  ConversationDetailsAgentMenuItem,
  ConversationDetailsAgentMenuItemSkeleton,
} from "@/features/conversations/components/conversation-details-agent-menu-item"
import { useConversationAgentList } from "@/features/conversations/hooks/use-conversation-agent-list"
import { useSyncConversationAgentList } from "@/features/conversations/hooks/use-sync-conversation-agent-list"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"
import { useIntersection } from "@/hooks/use-intersection"
import { useMe } from "@/hooks/use-me"

type ConversationDetailsAgentMenuProps = React.ComponentProps<
  typeof SubSidebarMenu
> & {
  conversationId: string
  viewportRef: React.RefObject<HTMLDivElement | null>
}

export function ConversationDetailsAgentMenu({
  conversationId,
  viewportRef,
  ...props
}: ConversationDetailsAgentMenuProps) {
  const { data: me } = useMe()
  const { canManageAgents, openAddAgent } = useConversationActions()
  const { data: conversationAgents } = useConversationAgentList(conversationId)

  const agentIds = conversationAgents.map(({ agentId }) => agentId)

  const { isPending, isFetching, fetchNextPage, hasNextPage } =
    useSyncConversationAgentList(conversationId)
  useSyncAgents(agentIds)
  useSyncUserAgents(agentIds)
  const { data: agents } = useAgents(agentIds)

  const creatorIds = React.useMemo(
    () => [
      ...new Set(
        agents
          .filter(
            (agent) =>
              agent.state === "ready" &&
              Boolean(agent.userId) &&
              agent.userId !== me.id
          )
          .map((agent) => agent.userId)
      ),
    ],
    [agents, me.id]
  )
  useSyncUsers(creatorIds)

  const lastConversationAgentId = conversationAgents.at(-1)?.id

  const observerRef = useIntersection<HTMLLIElement>({
    viewportRef,
    targetId: lastConversationAgentId,
    rootMargin: "0px 0px 750px 0px",
    onIntersection: () => {
      if (hasNextPage && !isFetching) {
        void fetchNextPage({ cancelRefetch: false })
      }
    },
  })

  return (
    <SubSidebarMenu
      aria-label="Conversation agents"
      aria-busy={isPending}
      {...props}
    >
      {isPending && conversationAgents.length === 0 ? (
        Array.from({ length: 3 }, (_, index) => (
          <ConversationDetailsAgentMenuItemSkeleton key={index} />
        ))
      ) : conversationAgents.length === 0 ? (
        <SubSidebarMenuItem className="flex flex-col items-center justify-center gap-2 px-3 py-8 text-center">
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
              Add agent
            </Button>
          )}
        </SubSidebarMenuItem>
      ) : (
        conversationAgents.map((conversationAgent) => (
          <ConversationDetailsAgentMenuItem
            key={conversationAgent.id}
            conversationAgent={conversationAgent}
          />
        ))
      )}
      <SubSidebarMenuItem
        ref={observerRef}
        aria-hidden="true"
        className="h-px"
      />
    </SubSidebarMenu>
  )
}
