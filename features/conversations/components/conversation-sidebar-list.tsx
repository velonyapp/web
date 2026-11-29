"use client"

import * as React from "react"

import { Spinner } from "@/components/ui/spinner"
import { useIntersection } from "@/hooks/use-intersection"
import { useConversationList } from "@/features/conversations/hooks/use-conversation-list"
import { useSyncConversationList } from "@/features/conversations/hooks/use-sync-conversation-list"
import {
  ConversationSidebarListItem,
  ConversationSidebarListItemSkeleton,
} from "@/features/conversations/components/conversation-sidebar-list-item"
import { useConversationLatestMessages } from "@/features/conversations/hooks/use-conversation-latest-messages"
import { useSyncConversationLatestMessages } from "@/features/conversations/hooks/use-sync-conversation-latest-messages"
import { useSyncUsers } from "@/features/identity/hooks/use-sync-users"

type ConversationSidebarListProps = React.ComponentProps<"div"> & {
  viewportRef: React.RefObject<HTMLDivElement | null>
}

export function ConversationSidebarList({
  viewportRef,
  ...props
}: ConversationSidebarListProps) {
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

  const observerRef = useIntersection({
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
      <div {...props}>
        {Array.from({ length: 25 }, (_, index) => (
          <ConversationSidebarListItemSkeleton key={index} />
        ))}
      </div>
    )
  }

  return (
    <div {...props}>
      {conversations.map((conversation, index, conversations) => (
        <ConversationSidebarListItem
          key={conversation.id}
          ref={index === conversations.length - 1 ? observerRef : undefined}
          conversation={conversation}
        />
      ))}
      {isFetchingNextPage && (
        <div className="flex justify-center p-4">
          <Spinner className="size-3 text-muted-foreground" />
        </div>
      )}
    </div>
  )
}
