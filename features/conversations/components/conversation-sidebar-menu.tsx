"use client"

import * as React from "react"
import { AlertCircle, MessagesSquare, RotateCw, Search } from "lucide-react"

import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar"
import { useIntersection } from "@/hooks/use-intersection"
import { useListReorderAnimation } from "@/hooks/use-list-reorder-animation"
import { useConversationList } from "@/features/conversations/hooks/use-conversation-list"
import { useSyncConversationList } from "@/features/conversations/hooks/use-sync-conversation-list"
import {
  ConversationSidebarMenuItem,
  ConversationSidebarMenuItemSkeleton,
} from "@/features/conversations/components/conversation-sidebar-menu-item"
import { NewConversationButton } from "@/features/conversations/components/new-conversation-button"
import { useConversationLatestMessages } from "@/features/conversations/hooks/use-conversation-latest-messages"
import { useSyncConversationLatestMessages } from "@/features/conversations/hooks/use-sync-conversation-latest-messages"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"

type ConversationSidebarMenuProps = React.ComponentProps<typeof SidebarMenu> & {
  viewportRef: React.RefObject<HTMLDivElement | null>
  search?: string
  onClearSearch?: () => void
}

export function ConversationSidebarMenu({
  viewportRef,
  search = "",
  onClearSearch,
  className,
  ref,
  ...props
}: ConversationSidebarMenuProps) {
  const { data: conversations } = useConversationList()

  const normalizedSearch = search.trim().toLowerCase()
  const filteredConversations = normalizedSearch
    ? conversations.filter(
        (conversation) =>
          conversation.title.toLowerCase().includes(normalizedSearch) ||
          conversation.description.toLowerCase().includes(normalizedSearch)
      )
    : conversations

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
  const filteredConversationIds = filteredConversations.map(({ id }) => id)

  const listRef = useListReorderAnimation<HTMLUListElement>({
    itemIds: filteredConversationIds,
    viewportRef,
    resetKey: normalizedSearch,
  })

  const setMenuRef = React.useCallback(
    (node: HTMLUListElement | null) => {
      listRef.current = node
      if (typeof ref === "function") {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [listRef, ref]
  )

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
        <NewConversationButton variant="empty" />
      </div>
    )
  }

  if (normalizedSearch && filteredConversations.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <Search className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">
            No conversations found
          </p>
          <p className="text-[0.6875rem] text-muted-foreground">
            No conversations match &ldquo;{search.trim()}&rdquo;.
          </p>
        </div>
        {onClearSearch && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-1 cursor-pointer"
            onClick={onClearSearch}
          >
            Clear search
          </Button>
        )}
      </div>
    )
  }

  return (
    <SidebarMenu
      ref={setMenuRef}
      className={cn("relative", className)}
      {...props}
    >
      {filteredConversations.map((conversation, index, items) => (
        <ConversationSidebarMenuItem
          key={conversation.id}
          ref={
            !normalizedSearch && index === items.length - 1
              ? observerRef
              : undefined
          }
          conversation={conversation}
        />
      ))}
      {!normalizedSearch && isFetchingNextPage && (
        <SidebarMenuItem className="flex justify-center p-4">
          <Spinner className="size-3 text-muted-foreground" />
        </SidebarMenuItem>
      )}
    </SidebarMenu>
  )
}
