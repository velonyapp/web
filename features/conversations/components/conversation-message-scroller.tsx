"use client"

import * as React from "react"

import { Spinner } from "@/components/ui/spinner"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { useIntersection } from "@/hooks/use-intersection"
import { useMessageList } from "@/features/conversations/hooks/use-message-list"
import { useSyncConversationUsers } from "@/features/conversations/hooks/use-sync-conversation-users"
import { useSyncMessageList } from "@/features/conversations/hooks/use-sync-message-list"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"
import { ConversationMessage } from "@/features/conversations/components/conversation-message"
import type { Message } from "@/types/message"
import { cn } from "cn"

type ConversationMessageScrollerProps = React.ComponentProps<"div"> & {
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

export function ConversationMessageScroller({
  conversationId,
  className,
  ...props
}: ConversationMessageScrollerProps) {
  const viewportRef = React.useRef<HTMLDivElement>(null)

  const { data: messages } = useMessageList(conversationId)

  const userIds = messages
    .map(({ userId }) => userId)
    .filter((userId) => userId != null)

  const {
    isFetched,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSyncMessageList(conversationId)
  useSyncUsers(userIds)
  useSyncConversationUsers(conversationId, userIds)

  const firstMessageId = messages.at(0)?.id

  const observerRef = useIntersection({
    viewportRef,
    targetId: firstMessageId,
    rootMargin: "750px 0px 0px 0px",
    onIntersectionEnter: () => {
      if (hasNextPage && !isFetching) {
        void fetchNextPage({
          cancelRefetch: false,
        })
      }
    },
  })

  return (
    <div
      className={cn("flex min-h-0 flex-1 flex-col", className)}
      {...props}
    >
      <MessageScrollerProvider autoScroll defaultScrollPosition="end">
        <MessageScroller className="relative min-h-0 flex-1">
          {isFetchingNextPage && (
            <EarlierMessagesSpinner key={conversationId} />
          )}

          <MessageScrollerViewport
            ref={viewportRef}
            preserveScrollOnPrepend={isFetched}
            className="contain-none chat-scrollbar"
          >
            <MessageScrollerContent className="justify-end gap-0.5 px-4 pt-3 pb-4">
              {messages.map((message, index, messages) => {
                const mergeWithPrevious = shouldMerge(
                  message,
                  messages[index - 1]
                )
                const mergeWithNext = shouldMerge(message, messages[index + 1])

                return (
                  <MessageScrollerItem
                    key={message.id}
                    ref={index === 0 ? observerRef : undefined}
                    messageId={message.id}
                    className={cn(
                      "[content-visibility:visible]",
                      !mergeWithPrevious && "mt-0.5 first:mt-0"
                    )}
                  >
                    <ConversationMessage
                      message={message}
                      mergeWithPrevious={mergeWithPrevious}
                      mergeWithNext={mergeWithNext}
                    />
                  </MessageScrollerItem>
                )
              })}
            </MessageScrollerContent>
          </MessageScrollerViewport>

          <MessageScrollerButton className="rounded-full shadow-md" />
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
