"use client"

import * as React from "react"
import { Check, X } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { useConversationMessageActions } from "@/features/conversations/components/conversation-message-actions-provider"
import { isCoarsePointer } from "@/lib/device"

type ConversationMessageEditorProps = {
  isMe?: boolean
  mergeWithPrevious?: boolean
  mergeWithNext?: boolean
}

export function ConversationMessageEditor({
  isMe = true,
  mergeWithPrevious = false,
  mergeWithNext = false,
}: ConversationMessageEditorProps) {
  const { message, cancelEditing, saveEdit } = useConversationMessageActions()
  const [content, setContent] = React.useState(message.content)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.focus()
    const end = textarea.value.length
    textarea.setSelectionRange(end, end)
  }, [])

  const trimmed = content.trim()
  const canSave = trimmed.length > 0 && content !== message.content

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!trimmed) return
    saveEdit(content)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-fit max-w-[80%] min-w-0 flex-col gap-1 group-data-[align=end]/message:self-end"
    >
      <div
        className={cn(
          "w-fit max-w-full min-w-[min(10rem,100%)] overflow-hidden rounded-lg p-[1.5px] shadow-xs transition-shadow",
          isMe
            ? "bg-linear-to-b from-[#c83758] via-[#7d2f96] to-[#3649b8] bg-fixed focus-within:shadow-[0_0_0_2px_rgba(125,47,150,0.28)]"
            : "bg-border focus-within:bg-ring focus-within:ring-2 focus-within:ring-ring/20",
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
        <div
          className={cn(
            "w-full overflow-hidden rounded-[calc(var(--radius-lg)-1.5px)] bg-background",
            mergeWithPrevious &&
              (isMe
                ? "rounded-tr-[calc(var(--radius)*0.4-1.5px)]"
                : "rounded-tl-[calc(var(--radius)*0.4-1.5px)]"),
            mergeWithNext &&
              (isMe
                ? "rounded-br-[calc(var(--radius)*0.4-1.5px)]"
                : "rounded-bl-[calc(var(--radius)*0.4-1.5px)]")
          )}
        >
          <div className="w-full bg-input/20 px-2.5 py-1.5 text-xs/relaxed text-foreground dark:bg-input/30">
            <div className="grid max-h-48">
              <span
                aria-hidden="true"
                className="invisible col-start-1 row-start-1 max-h-48 overflow-hidden whitespace-pre-wrap wrap-break-word"
              >
                {content + "\u200b"}
              </span>
              <textarea
                ref={textareaRef}
                aria-label="Edit message"
                enterKeyHint="enter"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault()
                    cancelEditing()
                    return
                  }

                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing &&
                    !isCoarsePointer()
                  ) {
                    event.preventDefault()
                    event.currentTarget.form?.requestSubmit()
                  }
                }}
                rows={1}
                className="col-start-1 row-start-1 h-full w-full resize-none scrollbar-none overflow-y-auto border-0 bg-transparent p-0 text-inherit outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-0.5">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Cancel edit"
          className="cursor-pointer text-muted-foreground hover:text-foreground"
          onClick={cancelEditing}
        >
          <X />
        </Button>
        <Button
          type="submit"
          size="icon-sm"
          variant="ghost"
          aria-label="Save edit"
          className="cursor-pointer text-muted-foreground hover:text-foreground"
          disabled={!canSave}
        >
          <Check />
        </Button>
      </div>
    </form>
  )
}
