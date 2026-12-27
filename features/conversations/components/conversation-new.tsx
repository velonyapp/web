"use client"

import { ArrowUp, Paperclip } from "lucide-react"
import { useEffect, useRef, useState, type SubmitEvent } from "react"
import TextareaAutosize from "react-textarea-autosize"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { SidebarOpenTrigger } from "@/features/app/sidebar-open-trigger"
import { useStartConversation } from "@/features/conversations/hooks/use-start-conversation"
import { isCoarsePointer } from "@/lib/device"

export function ConversationNew() {
  const [content, setContent] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { mutate, isPending, error } = useStartConversation()

  useEffect(() => {
    if (!isCoarsePointer()) {
      textareaRef.current?.focus()
    }
  }, [])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!content.trim() || isPending) return

    mutate(content)
  }

  return (
    <div className="relative flex h-full flex-col items-center justify-center px-4">
      <SidebarOpenTrigger className="absolute top-3 left-3" />
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Start a new conversation
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="w-full">
          <InputGroup
            className="h-auto min-h-0 gap-1 overflow-hidden has-[[data-slot=input-group-control]:focus-visible]:border-input has-[[data-slot=input-group-control]:focus-visible]:ring-0"
            style={{ borderRadius: "20px" }}
          >
            <TextareaAutosize
              ref={textareaRef}
              data-slot="input-group-control"
              aria-label="Message"
              enterKeyHint="enter"
              disabled={isPending}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              onKeyDown={(event) => {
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
              placeholder="Type a message"
              className="min-w-0 flex-1 resize-none scrollbar-none rounded-none border-0 bg-transparent py-3 pr-3 pl-1 text-base leading-5 outline-none placeholder:text-muted-foreground disabled:opacity-50 md:text-sm"
            />

            <InputGroupAddon align="inline-start" className="self-end">
              <InputGroupButton
                size="icon-sm"
                aria-label="Attach file"
                disabled={isPending}
              >
                <Paperclip />
              </InputGroupButton>
            </InputGroupAddon>

            <InputGroupAddon align="inline-end" className="self-end">
              <InputGroupButton
                type="submit"
                size="icon-sm"
                variant="default"
                className="rounded-full"
                aria-label="Send message"
                disabled={!content.trim() || isPending}
              >
                {isPending ? <Spinner /> : <ArrowUp />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>

          {error && (
            <p className="mt-2 text-center text-sm text-destructive">
              {error.message}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}
