"use client"

import * as React from "react"
import { Check, Pencil } from "lucide-react"
import TextareaAutosize from "react-textarea-autosize"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ConversationAvatar,
  ConversationAvatarSkeleton,
} from "@/features/conversations/components/conversation-avatar"
import { useConversationMe } from "@/features/conversations/hooks/use-conversation-me"
import { useUpdateConversation } from "@/features/conversations/hooks/use-update-conversation"
import type { Conversation } from "@/types/conversation"

type ConversationDetailsProfileProps = React.ComponentProps<"div"> & {
  conversation: Conversation
}

export function ConversationDetailsProfile({
  conversation,
  className,
  ...props
}: ConversationDetailsProfileProps) {
  const [isEditingTitle, setIsEditingTitle] = React.useState(false)
  const [isEditingDescription, setIsEditingDescription] = React.useState(false)
  const { data: conversationMe } = useConversationMe(conversation.id)

  const canUpdate =
    conversationMe?.state === "ready" &&
    (conversationMe.role === "owner" || conversationMe.role === "admin")

  const hasDescription = conversation.description.trim().length > 0

  return (
    <div
      className={cn("flex flex-col items-center gap-4", className)}
      {...props}
    >
      <ConversationAvatar conversation={conversation} size="3xl" />

      <div className="w-full space-y-2">
        {isEditingTitle ? (
          <ConversationTitleEditor
            conversation={conversation}
            onClose={() => setIsEditingTitle(false)}
          />
        ) : (
          <div className="relative w-full px-10 py-0.5">
            <h3 className="text-center text-lg leading-snug font-semibold wrap-anywhere">
              {conversation.title}
            </h3>
            {canUpdate && (
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Edit conversation title"
                onClick={() => setIsEditingTitle(true)}
                className="absolute top-0 right-0 cursor-pointer text-muted-foreground/60 hover:text-foreground"
              >
                <Pencil />
              </Button>
            )}
          </div>
        )}

        {isEditingDescription ? (
          <ConversationDescriptionEditor
            conversation={conversation}
            onClose={() => setIsEditingDescription(false)}
          />
        ) : hasDescription ? (
          <div className="relative w-full py-0.5 pr-10 text-left">
            <p className="leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted-foreground">
              {conversation.description}
            </p>
            {canUpdate && (
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Edit conversation description"
                onClick={() => setIsEditingDescription(true)}
                className="absolute top-0 right-0 cursor-pointer text-muted-foreground/60 hover:text-foreground"
              >
                <Pencil />
              </Button>
            )}
          </div>
        ) : canUpdate ? (
          <div className="w-full text-left">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditingDescription(true)}
              className="cursor-pointer px-0 text-muted-foreground/60 hover:bg-transparent hover:text-foreground"
            >
              Add description
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function ConversationTitleEditor({
  conversation,
  onClose,
}: {
  conversation: Conversation
  onClose: () => void
}) {
  const [title, setTitle] = React.useState(conversation.title)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const settledRef = React.useRef(false)
  const { mutate: updateConversation } = useUpdateConversation()

  React.useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.focus()
    const end = textarea.value.length
    textarea.setSelectionRange(end, end)
  }, [])

  function commit() {
    if (settledRef.current) return
    settledRef.current = true
    onClose()

    const trimmed = title.trim()
    if (!trimmed || trimmed === conversation.title) return

    updateConversation({ conversation, title: trimmed })
  }

  function cancel() {
    if (settledRef.current) return
    settledRef.current = true
    onClose()
  }

  return (
    <div className="relative w-full px-10 py-0.5">
      <TextareaAutosize
        ref={textareaRef}
        aria-label="Conversation title"
        value={title}
        maxLength={100}
        rows={1}
        minRows={1}
        maxRows={4}
        onChange={(event) =>
          setTitle(event.target.value.replace(/\r?\n/g, " "))
        }
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault()
            cancel()
            return
          }

          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault()
            commit()
          }
        }}
        className="block w-full resize-none scrollbar-none bg-transparent text-center text-lg leading-snug font-semibold outline-none"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        aria-label="Save conversation title"
        onMouseDown={(event) => event.preventDefault()}
        onClick={commit}
        className="absolute top-0 right-0 cursor-pointer text-muted-foreground hover:text-foreground"
      >
        <Check />
      </Button>
    </div>
  )
}

function ConversationDescriptionEditor({
  conversation,
  onClose,
}: {
  conversation: Conversation
  onClose: () => void
}) {
  const [description, setDescription] = React.useState(conversation.description)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const settledRef = React.useRef(false)
  const { mutate: updateConversation } = useUpdateConversation()

  React.useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.focus()
    const end = textarea.value.length
    textarea.setSelectionRange(end, end)
  }, [])

  function commit() {
    if (settledRef.current) return
    settledRef.current = true
    onClose()

    const trimmed = description.trim()
    if (trimmed === conversation.description) return

    updateConversation({ conversation, description: trimmed })
  }

  function cancel() {
    if (settledRef.current) return
    settledRef.current = true
    onClose()
  }

  return (
    <div className="relative w-full py-0.5 pr-10">
      <TextareaAutosize
        ref={textareaRef}
        aria-label="Conversation description"
        placeholder="Add description"
        value={description}
        maxLength={1000}
        rows={1}
        minRows={1}
        maxRows={6}
        onChange={(event) => setDescription(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault()
            cancel()
            return
          }

          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault()
            commit()
          }
        }}
        className="block w-full resize-none scrollbar-none bg-transparent text-left leading-relaxed text-muted-foreground outline-none placeholder:text-muted-foreground/60"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        aria-label="Save conversation description"
        onMouseDown={(event) => event.preventDefault()}
        onClick={commit}
        className="absolute top-0 right-0 cursor-pointer text-muted-foreground hover:text-foreground"
      >
        <Check />
      </Button>
    </div>
  )
}

export function ConversationDetailsProfileSkeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col items-center gap-4", className)}
      {...props}
    >
      <ConversationAvatarSkeleton size="3xl" />

      <div className="w-full space-y-2">
        <div className="flex h-[1lh] items-center justify-center text-lg">
          <Skeleton className="h-6 w-3/5" />
        </div>

        <div className="leading-relaxed">
          <div className="flex h-[1lh] items-center">
            <Skeleton className="h-4 w-full" />
          </div>
          <div className="flex h-[1lh] items-center justify-center">
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    </div>
  )
}
