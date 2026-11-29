"use client"

import * as React from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/components/ui/message"
import { MessageScrollerItem } from "@/components/ui/message-scroller"
import {
  ConversationMessageUserAvatar,
  ConversationMessageUserAvatarPending,
  ConversationMessageUserAvatarMissing,
} from "@/features/conversations/components/conversation-message-user-avatar"
import { useUser } from "@/features/identity/hooks/use-user"
import type { Message as MessageX } from "@/features/conversations/types/message"
import { cn } from "cn"

type ConversationMessageListItemProps = React.ComponentProps<
  typeof MessageScrollerItem
> & {
  message: MessageX
  mergeWithNext?: boolean
  mergeWithPrevious?: boolean
}

export function ConversationMessageListItem({
  message,
  mergeWithNext = false,
  mergeWithPrevious = false,
  ...props
}: ConversationMessageListItemProps) {
  const { data: user } = useUser(message.userId ?? "")

  const username =
    message.userId === null
      ? "Unknown"
      : !user || user.state === "pending"
        ? "..."
        : user.state === "missing"
          ? "Unknown"
          : user.username

  return (
    <MessageScrollerItem {...props}>
      <Message className={message.state === "ready" ? undefined : "opacity-70"}>
        <MessageAvatar
          className={cn(
            "self-start group-has-data-[slot=message-footer]/message:translate-y-0",
            mergeWithPrevious
              ? "invisible mt-0 h-0 min-h-0 overflow-hidden"
              : "mt-2"
          )}
        >
          {message.userId === null ? (
            <ConversationMessageUserAvatarMissing />
          ) : user ? (
            <ConversationMessageUserAvatar user={user} />
          ) : (
            <ConversationMessageUserAvatarPending />
          )}
        </MessageAvatar>

        <MessageContent className="gap-0">
          <div className="flex flex-col gap-0.5">
            {!mergeWithPrevious && (
              <MessageHeader className="px-1">{username}</MessageHeader>
            )}

            <Bubble variant="secondary">
              <BubbleContent>{message.content}</BubbleContent>
            </Bubble>
          </div>

          {!mergeWithNext && (
            <MessageFooter className="px-2">
              <time dateTime={message.createTime.toISOString()}>
                {timeFormatter.format(message.createTime)}
              </time>
            </MessageFooter>
          )}
        </MessageContent>
      </Message>
    </MessageScrollerItem>
  )
}

const timeFormatter = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
})
