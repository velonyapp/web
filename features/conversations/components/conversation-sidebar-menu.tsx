"use client"

import * as React from "react"
import { AlertCircle, MessagesSquare, RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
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

  if (isError && conversations.length === 0) {
    return (
      <div
        role="alert"
        className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center"
      >
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <AlertCircle className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">
            Couldn&apos;t load conversations
          </p>
          <p className="text-[0.6875rem] text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "Something went wrong. Please try again."}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1 cursor-pointer"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          {isFetching ? <Spinner /> : <RotateCw />}
          Retry
        </Button>
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <MessagesSquare className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">
            No conversations yet
          </p>
          <p className="text-[0.6875rem] text-muted-foreground">
            Start a conversation and it will show up here.
          </p>
        </div>
      </div>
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
