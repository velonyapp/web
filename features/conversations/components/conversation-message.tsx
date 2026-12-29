"use client"

import * as React from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/components/ui/message"
import { PopoverTrigger } from "@/components/ui/popover"
import { TouchRipple } from "@/components/ui/touch-ripple"
import { ConversationMessageActions } from "@/features/conversations/components/conversation-message-actions"
import {
  ConversationMessageActionsProvider,
  useConversationMessageActions,
} from "@/features/conversations/components/conversation-message-actions-provider"
import { ConversationMessageContextMenu } from "@/features/conversations/components/conversation-message-context-menu"
import { ConversationMessageEditor } from "@/features/conversations/components/conversation-message-editor"
import {
  ConversationUserAvatar,
  ConversationUserAvatarPending,
  ConversationUserAvatarMissing,
} from "@/features/conversations/components/conversation-user-avatar"
import {
  ConversationUserPopover,
  ConversationUserPopoverContent,
} from "@/features/conversations/components/conversation-user-popover"
import { useUser } from "@/features/conversations/hooks/use-user"
import { useMe } from "@/hooks/use-me"
import type { Message as MessageX } from "@/types/message"
import { cn } from "cn"

type ConversationMessageProps = React.ComponentProps<typeof Message> & {
  message: MessageX
  mergeWithNext?: boolean
  mergeWithPrevious?: boolean
}

export function ConversationMessage({
  message,
  mergeWithNext = false,
  mergeWithPrevious = false,
  className,
  ...props
}: ConversationMessageProps) {
  const { data: me } = useMe()
  const isMe = message.userId !== null && message.userId === me.id
  const { data: user } = useUser(message.userId ?? "")

  let username = "Unknown"
  if (!user || user.state === "pending") {
    username = "..."
  } else if (user.state === "ready") {
    username = user.username
  }

  const timestamp = timeFormatter.format(message.createTime)

  return (
    <Message
      align={isMe ? "end" : "start"}
      className={cn(
        message.state === "ready" ? undefined : "opacity-70",
        className
      )}
      {...props}
    >
      {!isMe && (
        <MessageAvatar
          className={cn(
            "self-start overflow-visible group-has-data-[slot=message-footer]/message:translate-y-0",
            mergeWithPrevious
              ? "invisible mt-0 h-0 min-h-0 overflow-hidden"
              : "mt-2"
          )}
        >
          {message.userId === null ? (
            <ConversationUserAvatarMissing />
          ) : user?.state === "ready" ? (
            <ConversationUserPopover>
              <PopoverTrigger
                aria-label={`View ${user.username}'s profile`}
                render={
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    className="cursor-pointer rounded-full"
                  />
                }
              >
                <ConversationUserAvatar user={user} />
              </PopoverTrigger>
              <ConversationUserPopoverContent
                user={user}
                side="right"
                align="start"
              />
            </ConversationUserPopover>
          ) : user ? (
            <ConversationUserAvatar user={user} />
          ) : (
            <ConversationUserAvatarPending />
          )}
        </MessageAvatar>
      )}

      <MessageContent className="gap-0">
        <div className="flex w-full flex-col gap-0.5">
          {!isMe && !mergeWithPrevious && (
            <MessageHeader className="px-1">
              {user?.state === "ready" ? (
                <ConversationUserPopover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant="link"
                        size="xs"
                        className="h-auto max-w-full cursor-pointer p-0 text-left wrap-anywhere whitespace-normal text-inherit"
                      />
                    }
                  >
                    {username}
                  </PopoverTrigger>
                  <ConversationUserPopoverContent
                    user={user}
                    side="bottom"
                    align="start"
                  />
                </ConversationUserPopover>
              ) : (
                username
              )}
            </MessageHeader>
          )}

          <ConversationMessageActionsProvider message={message}>
            <ConversationMessageBody
              isMe={isMe}
              mergeWithPrevious={mergeWithPrevious}
              mergeWithNext={mergeWithNext}
            />
          </ConversationMessageActionsProvider>
        </div>

        {!mergeWithNext && (
          <MessageFooter className="px-1 select-none">
            <time dateTime={message.createTime.toISOString()}>{timestamp}</time>
          </MessageFooter>
        )}
      </MessageContent>
    </Message>
  )
}

function ConversationMessageBody({
  isMe,
  mergeWithPrevious,
  mergeWithNext,
}: {
  isMe: boolean
  mergeWithPrevious: boolean
  mergeWithNext: boolean
}) {
  const { message, isEditing } = useConversationMessageActions()

  if (isEditing) {
    return (
      <ConversationMessageEditor
        isMe={isMe}
        mergeWithPrevious={mergeWithPrevious}
        mergeWithNext={mergeWithNext}
      />
    )
  }

  return (
    <div className="flex w-full items-end gap-1 group-data-[align=end]/message:flex-row-reverse">
      <ConversationMessageContextMenu>
        <Bubble
          variant={isMe ? "default" : "secondary"}
          className={
            isMe
              ? "*:data-[slot=bubble-content]:bg-linear-to-b *:data-[slot=bubble-content]:from-[#c83758] *:data-[slot=bubble-content]:via-[#7d2f96] *:data-[slot=bubble-content]:to-[#3649b8] *:data-[slot=bubble-content]:bg-fixed *:data-[slot=bubble-content]:text-white"
              : undefined
          }
        >
          <BubbleContent
            className={cn(
              mergeWithPrevious &&
                (isMe
                  ? "rounded-tr-[calc(var(--radius)*0.4)]"
                  : "rounded-tl-[calc(var(--radius)*0.4)]"),
              mergeWithNext &&
                (isMe
                  ? "rounded-br-[calc(var(--radius)*0.4)]"
                  : "rounded-bl-[calc(var(--radius)*0.4)]")
            )}
          >
            {message.content}
            <TouchRipple />
          </BubbleContent>
        </Bubble>
      </ConversationMessageContextMenu>
      <ConversationMessageActions />
    </div>
  )
}

const timeFormatter = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
})
