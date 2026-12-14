"use client"

import * as React from "react"

import { Spinner } from "@/components/ui/spinner"
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar"
import { useIntersection } from "@/hooks/use-intersection"
import { useConversationList } from "@/features/conversations/hooks/use-conversation-list"
import { useSyncConversationList } from "@/features/conversations/hooks/use-sync-conversation-list"
import {
  ConversationSidebarMenuItem,
  ConversationSidebarMenuItemSkeleton,
} from "@/features/conversations/components/conversation-sidebar-menu-item"
import { useConversationLatestMessages } from "@/features/conversations/hooks/use-conversation-latest-messages"
import { useSyncConversationLatestMessages } from "@/features/conversations/hooks/use-sync-conversation-latest-messages"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"

type ConversationSidebarMenuProps = React.ComponentProps<typeof SidebarMenu> & {
  viewportRef: React.RefObject<HTMLDivElement | null>
}

export function ConversationSidebarMenu({
  viewportRef,
  ...props
}: ConversationSidebarMenuProps) {
  const { data: conversations } = useConversationList()

  const conversationIds = conversations.map(({ id }) => id)

  const { data: messages } = useConversationLatestMessages(conversationIds)

  const userIds = messages
    .map(({ userId }) => userId)
    .filter((userId) => userId != null)

  const {
    isPending,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSyncConversationList()
  useSyncConversationLatestMessages(conversationIds)
  useSyncUsers(userIds)

  const lastConversationId = conversations.at(-1)?.id

  const observerRef = useIntersection<HTMLLIElement>({
    viewportRef,
    targetId: lastConversationId,
    rootMargin: "0px 0px 750px 0px",
    onIntersectionEnter: () => {
      if (hasNextPage && !isFetching) {
        void fetchNextPage({
          cancelRefetch: false,
        })
      }
    },
  })

  if (isPending && conversations.length === 0) {
    return (
      <SidebarMenu {...props}>
        {Array.from({ length: 25 }, (_, index) => (
          <ConversationSidebarMenuItemSkeleton key={index} />
        ))}
      </SidebarMenu>
    )
  }

  return (
    <SidebarMenu {...props}>
      {conversations.map((conversation, index, conversations) => (
        <ConversationSidebarMenuItem
          key={conversation.id}
          ref={index === conversations.length - 1 ? observerRef : undefined}
          conversation={conversation}
        />
      ))}
      {isFetchingNextPage && (
        <SidebarMenuItem className="flex justify-center p-4">
          <Spinner className="size-3 text-muted-foreground" />
        </SidebarMenuItem>
      )}
    </SidebarMenu>
  )
}
