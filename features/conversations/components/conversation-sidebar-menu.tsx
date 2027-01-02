"use client"

import type { ComponentPropsWithoutRef, RefObject } from "react"

import { cn } from "cn"
import { Spinner } from "@/components/ui/spinner"
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar"
import { useIntersection } from "@/hooks/use-intersection"
import { useListReorderAnimation } from "@/hooks/use-list-reorder-animation"
import { useConversationList } from "@/features/conversations/hooks/use-conversation-list"
import { useSyncConversationList } from "@/features/conversations/hooks/use-sync-conversation-list"
import { ConversationSidebarMenuEmpty } from "@/features/conversations/components/conversation-sidebar-menu-empty"
import { ConversationSidebarMenuError } from "@/features/conversations/components/conversation-sidebar-menu-error"
import {
  ConversationSidebarMenuItem,
  ConversationSidebarMenuItemSkeleton,
} from "@/features/conversations/components/conversation-sidebar-menu-item"
import { useConversationLatestMessages } from "@/features/conversations/hooks/use-conversation-latest-messages"
import { useSyncConversationLatestMessages } from "@/features/conversations/hooks/use-sync-conversation-latest-messages"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"

type ConversationSidebarMenuProps = ComponentPropsWithoutRef<
  typeof SidebarMenu
> & {
  viewportRef: RefObject<HTMLDivElement | null>
}

export function ConversationSidebarMenu({
  viewportRef,
  className,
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
    isError,
    error,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSyncConversationList()
  useSyncConversationLatestMessages(conversationIds)
  useSyncUsers(userIds)

  const lastConversationId = conversationIds.at(-1)

  const listRef = useListReorderAnimation<HTMLUListElement>({
    itemIds: conversationIds,
    viewportRef,
  })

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

  if (isError && conversations.length === 0) {
    return (
      <ConversationSidebarMenuError
        error={error}
        isFetching={isFetching}
        onRetry={() => void refetch()}
      />
    )
  }

  if (conversations.length === 0) {
    return <ConversationSidebarMenuEmpty />
  }

  return (
    <SidebarMenu ref={listRef} className={cn("relative", className)} {...props}>
      {conversations.map((conversation) => (
        <ConversationSidebarMenuItem
          key={conversation.id}
          ref={
            conversation.id === lastConversationId ? observerRef : undefined
          }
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
