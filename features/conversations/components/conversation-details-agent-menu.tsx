"use client"

import * as React from "react"

import { SubSidebarMenu, SubSidebarMenuItem } from "@/components/ui/sub-sidebar"
import { useAgents } from "@/features/agents/hooks/use-agents"
import { useSyncAgents } from "@/features/agents/hooks/use-sync-agents"
import { useSyncUserAgents } from "@/features/agents/hooks/use-sync-user-agents"
import { ConversationDetailsAgentMenuEmptyState } from "@/features/conversations/components/conversation-details-agent-menu-empty-state"
import {
  ConversationDetailsAgentMenuItem,
  ConversationDetailsAgentMenuItemSkeleton,
} from "@/features/conversations/components/conversation-details-agent-menu-item"
import { useConversationAgentList } from "@/features/conversations/hooks/use-conversation-agent-list"
import { useSyncConversationAgentList } from "@/features/conversations/hooks/use-sync-conversation-agent-list"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"
import { useIntersection } from "@/hooks/use-intersection"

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
  const { data: conversationAgents } = useConversationAgentList(conversationId)
  const agentIds = conversationAgents.map(({ agentId }) => agentId)

  const { data: agents } = useAgents(agentIds)
  const userIds = agents.map(({ userId }) => userId)

  const { isPending, isFetching, fetchNextPage, hasNextPage } =
    useSyncConversationAgentList(conversationId)
  useSyncAgents(agentIds)
  useSyncUserAgents(agentIds)
  useSyncUsers(userIds)

  const observerRef = useIntersection<HTMLLIElement>({
    viewportRef,
    targetId: conversationAgents.at(-1)?.id,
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
        <ConversationDetailsAgentMenuEmptyState />
      ) : (
        conversationAgents.map((conversationAgent) => {
          const agent = agents.find(
            ({ id }) => id === conversationAgent.agentId
          )
          if (!agent) return null

          return (
            <ConversationDetailsAgentMenuItem
              key={conversationAgent.id}
              agent={agent}
              conversationAgent={conversationAgent}
            />
          )
        })
      )}
      <SubSidebarMenuItem
        ref={observerRef}
        aria-hidden="true"
        className="h-px"
      />
    </SubSidebarMenu>
  )
}
