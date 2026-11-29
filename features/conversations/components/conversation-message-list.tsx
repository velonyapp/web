"use client"

import * as React from "react"

import { Spinner } from "@/components/ui/spinner"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { useIntersection } from "@/hooks/use-intersection"
import { useMessageList } from "@/features/conversations/hooks/use-message-list"
import { useSyncMessageList } from "@/features/conversations/hooks/use-sync-message-list"
import { useUsers } from "@/features/identity/hooks/use-users"
import { useSyncUsers } from "@/features/identity/hooks/use-sync-users"
import { ConversationMessageListItem } from "@/features/conversations/components/conversation-message-list-item"
import type { Message } from "@/features/conversations/types/message"
import { cn } from "cn"

type ConversationMessageListProps = React.ComponentProps<"div"> & {
  conversationId: string
}

function EarlierMessagesSpinner() {
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    const timeout = window.setTimeout(() => setVisible(true), 400)
    return () => window.clearTimeout(timeout)
  }, [])

  if (!visible) return null

  return (
    <div className="pointer-events-none absolute inset-x-0 top-2 z-10 flex justify-center">
      <Spinner className="size-3 text-muted-foreground" />
    </div>
  )
}

export function ConversationMessageList({
  conversationId,
  className,
  ...props
}: ConversationMessageListProps) {
  const viewportRef = React.useRef<HTMLDivElement>(null)

  const messageList = useMessageList(conversationId)
  const messageListSync = useSyncMessageList(conversationId)

  const userIds = messageList.data
    .map((message) => message.userId)
    .filter((userId) => userId !== null)

  const users = useUsers(userIds)
  const usersSync = useSyncUsers(userIds)

  const firstMessageId = messageList.data[0]?.id

  const firstMessageRef = useIntersection({
    viewportRef,
    targetId: firstMessageId,
    rootMargin: "750px 0px 0px 0px",
    onIntersection: ({ entry, wasIntersecting }) => {
      if (
        wasIntersecting === false &&
        entry.isIntersecting &&
        messageListSync.hasNextPage &&
        !messageListSync.isFetching
      ) {
        void messageListSync.fetchNextPage({
          cancelRefetch: false,
        })
      }
    },
  })

  if (messageListSync.isError) throw messageListSync.error
  if (usersSync.isError) throw usersSync.error

  return (
    <div
      className={cn("flex h-dvh min-h-0 flex-col px-2", className)}
      {...props}
    >
      <MessageScrollerProvider autoScroll defaultScrollPosition="end">
        <MessageScroller className="relative min-h-0 flex-1">
          {messageListSync.isFetchingNextPage && (
            <EarlierMessagesSpinner key={conversationId} />
          )}

          <MessageScrollerViewport ref={viewportRef} preserveScrollOnPrepend>
            <MessageScrollerContent className="gap-1">
              {messageList.data.map((message, index, messages) => {
                const user = users.data?.find(
                  (user) => user.id === message.userId
                )
                const isUserPending =
                  message.userId !== null && usersSync.isPending

                const mergeWithPrevious = shouldMerge(
                  message,
                  messages[index - 1]
                )
                const mergeWithNext = shouldMerge(message, messages[index + 1])

                return (
                  <ConversationMessageListItem
                    key={message.id}
                    ref={index === 0 ? firstMessageRef : undefined}
                    messageId={message.id}
                    message={message}
                    user={user}
                    isUserPending={isUserPending}
                    mergeWithPrevious={mergeWithPrevious}
                    mergeWithNext={mergeWithNext}
                  />
                )
              })}
            </MessageScrollerContent>
          </MessageScrollerViewport>

          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </div>
  )
}

function shouldMerge(message: Message, otherMessage?: Message) {
  return (
    message.userId !== null &&
    otherMessage !== undefined &&
    message.userId === otherMessage.userId &&
    Math.floor(message.createTime.getTime() / 60000) ===
      Math.floor(otherMessage.createTime.getTime() / 60000)
  )
}
