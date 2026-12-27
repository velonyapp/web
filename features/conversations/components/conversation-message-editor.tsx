"use client"

import * as React from "react"
import { Check, X } from "lucide-react"
import TextareaAutosize from "react-textarea-autosize"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import { useConversationMessageActions } from "@/features/conversations/components/conversation-message-actions-provider"
import { isCoarsePointer } from "@/lib/device"

export function ConversationMessageEditor() {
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
      className="w-full max-w-[80%] group-data-[align=end]/message:self-end"
    >
      <InputGroup
        className="h-auto min-h-0 gap-1 overflow-hidden has-[[data-slot=input-group-control]:focus-visible]:border-input has-[[data-slot=input-group-control]:focus-visible]:ring-0"
        style={{ borderRadius: "1.375rem" }}
      >
        <TextareaAutosize
          ref={textareaRef}
          data-slot="input-group-control"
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
          minRows={1}
          maxRows={6}
          className="min-w-0 flex-1 resize-none scrollbar-none rounded-none border-0 bg-transparent py-3 pr-1 pl-3 text-base leading-5 outline-none placeholder:text-muted-foreground md:text-sm"
        />

        <InputGroupAddon align="inline-end" className="gap-1 self-end py-1.5">
          <InputGroupButton
            type="button"
            size="icon-lg"
            variant="ghost"
            className="cursor-pointer rounded-full"
            aria-label="Cancel edit"
            onClick={cancelEditing}
          >
            <X />
          </InputGroupButton>
          <InputGroupButton
            type="submit"
            size="icon-lg"
            variant="ghost"
            className="cursor-pointer rounded-full"
            aria-label="Save edit"
            disabled={!canSave}
          >
            <Check />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
