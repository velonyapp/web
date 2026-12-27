"use client"

import * as React from "react"
import { Check, Pencil } from "lucide-react"
import TextareaAutosize from "react-textarea-autosize"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import {
  ConversationAvatar,
  ConversationAvatarSkeleton,
} from "@/features/conversations/components/conversation-avatar"
import { isCoarsePointer } from "@/lib/device"
import type { Conversation } from "@/types/conversation"

type ConversationDetailsProfileProps = React.ComponentProps<"div"> & {
  conversation: Conversation
  actions?: React.ReactNode
}

export function ConversationDetailsProfile({
  conversation,
  actions,
  className,
  ...props
}: ConversationDetailsProfileProps) {
  const {
    canUpdate,
    isEditingTitle,
    startEditingTitle,
    isEditingDescription,
    startEditingDescription,
  } = useConversationActions()

  const hasDescription = conversation.description.trim().length > 0

  return (
    <div
      className={cn("flex flex-col items-center gap-4", className)}
      {...props}
    >
      <ConversationAvatar conversation={conversation} size="3xl" />

      <div className="w-full space-y-4">
        {isEditingTitle ? (
          <ConversationTitleEditor initialTitle={conversation.title} />
        ) : (
          <div className="group/title relative w-full px-8 py-0.5">
            <h3 className="text-center text-lg leading-snug font-semibold wrap-anywhere">
              {conversation.title}
            </h3>
            {canUpdate && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Edit conversation title"
                onClick={startEditingTitle}
                className="pointer-events-none absolute top-0 -right-1 cursor-pointer text-muted-foreground/60 opacity-0 transition-opacity duration-150 group-has-[:focus-visible]/title:pointer-events-auto group-has-[:focus-visible]/title:opacity-100 group-hover/title:pointer-events-auto group-hover/title:opacity-100 hover:text-foreground [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
              >
                <Pencil />
              </Button>
            )}
          </div>
        )}

        {actions}

        {isEditingDescription ? (
          <div className="w-full text-left">
            <ConversationDescriptionEditor
              initialDescription={conversation.description}
            />
          </div>
        ) : hasDescription ? (
          <div className="group/description relative w-full py-0.5 pr-8 text-left">
            <p className="text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-foreground">
              {conversation.description}
            </p>
            {canUpdate && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Edit conversation description"
                onClick={startEditingDescription}
                className="pointer-events-none absolute top-0 -right-1 cursor-pointer text-muted-foreground/60 opacity-0 transition-opacity duration-150 group-has-[:focus-visible]/description:pointer-events-auto group-has-[:focus-visible]/description:opacity-100 group-hover/description:pointer-events-auto group-hover/description:opacity-100 hover:text-foreground [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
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
              onClick={startEditingDescription}
              className="h-auto cursor-pointer px-0 py-0.5 text-muted-foreground hover:bg-transparent hover:text-foreground"
            >
              Add description
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function ConversationTitleEditor({ initialTitle }: { initialTitle: string }) {
  const { cancelEditingTitle, saveTitle } = useConversationActions()
  const [title, setTitle] = React.useState(initialTitle)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const settledRef = React.useRef(false)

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
    saveTitle(title)
  }

  function cancel() {
    if (settledRef.current) return
    settledRef.current = true
    cancelEditingTitle()
  }

  return (
    <div className="relative w-full px-8 py-0.5">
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
        className="block w-full resize-none scrollbar-none bg-transparent text-center text-lg leading-snug font-semibold text-foreground outline-none"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Save conversation title"
        onMouseDown={(event) => event.preventDefault()}
        onClick={commit}
        className="absolute top-0 -right-1 cursor-pointer text-muted-foreground hover:text-foreground"
      >
        <Check />
      </Button>
    </div>
  )
}

function ConversationDescriptionEditor({
  initialDescription,
}: {
  initialDescription: string
}) {
  const { cancelEditingDescription, saveDescription } = useConversationActions()
  const [description, setDescription] = React.useState(initialDescription)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const settledRef = React.useRef(false)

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
    saveDescription(description)
  }

  function cancel() {
    if (settledRef.current) return
    settledRef.current = true
    cancelEditingDescription()
  }

  return (
    <div className="relative w-full py-0.5 pr-8">
      <TextareaAutosize
        ref={textareaRef}
        aria-label="Conversation description"
        placeholder="Add description"
        enterKeyHint="enter"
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
            !event.nativeEvent.isComposing &&
            !isCoarsePointer()
          ) {
            event.preventDefault()
            commit()
          }
        }}
        className="block w-full resize-none scrollbar-none bg-transparent text-left text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Save conversation description"
        onMouseDown={(event) => event.preventDefault()}
        onClick={commit}
        className="absolute top-0 -right-1 cursor-pointer text-muted-foreground hover:text-foreground"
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

      <div className="w-full space-y-4">
        <div className="flex h-[1lh] items-center justify-center text-lg">
          <Skeleton className="h-6 w-3/5" />
        </div>

        <div className="flex items-center justify-center gap-2">
          <Skeleton className="h-8 w-20 rounded-md" />
          <Skeleton className="h-8 w-20 rounded-md" />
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
