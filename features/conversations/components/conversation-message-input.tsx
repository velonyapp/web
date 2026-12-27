"use client"

import { ArrowUp, Paperclip, Smile } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type SubmitEvent,
} from "react"
import TextareaAutosize from "react-textarea-autosize"
import {
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerSearch,
} from "@/components/ui/emoji-picker"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useCreateMessage } from "@/features/conversations/hooks/use-create-message"
import { isCoarsePointer } from "@/lib/device"

type ConversationMessageInputProps = ComponentProps<"form"> & {
  conversationId: string
}

export function ConversationMessageInput({
  conversationId,
  onSubmit,
  ...props
}: ConversationMessageInputProps) {
  const [content, setContent] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const selectionRef = useRef<{ start: number; end: number } | null>(null)
  const { mutate } = useCreateMessage(conversationId)

  useEffect(() => {
    if (!isCoarsePointer()) {
      textareaRef.current?.focus()
    }
  }, [])

  function handleEmojiOpenChange(open: boolean) {
    if (open && textareaRef.current) {
      selectionRef.current = {
        start: textareaRef.current.selectionStart ?? content.length,
        end: textareaRef.current.selectionEnd ?? content.length,
      }
    }
  }

  function handleEmojiSelect(emoji: string) {
    const start = selectionRef.current?.start ?? content.length
    const end = selectionRef.current?.end ?? content.length
    const nextCursor = start + emoji.length

    setContent((prev) => prev.slice(0, start) + emoji + prev.slice(end))
    selectionRef.current = { start: nextCursor, end: nextCursor }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    onSubmit?.(event)
    if (event.defaultPrevented) return

    event.preventDefault()
    if (!content.trim()) return

    mutate(content)
    setContent("")
    textareaRef.current?.focus()
  }

  return (
    <form {...props} onSubmit={handleSubmit}>
      <InputGroup
        className="h-auto min-h-0 gap-1 overflow-hidden has-[[data-slot=input-group-control]:focus-visible]:border-input has-[[data-slot=input-group-control]:focus-visible]:ring-0"
        style={{ borderRadius: "1.375rem" }}
      >
        <TextareaAutosize
          ref={textareaRef}
          data-slot="input-group-control"
          aria-label="Message"
          enterKeyHint="enter"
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
          className="min-w-0 flex-1 resize-none scrollbar-none rounded-none border-0 bg-transparent py-3 pr-3 pl-1 text-base leading-5 outline-none placeholder:text-muted-foreground md:text-sm"
        />

        <InputGroupAddon align="inline-start" className="gap-0 self-end py-1.5">
          <InputGroupButton
            size="icon-lg"
            aria-label="Attach file"
            className="text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent"
          >
            <Paperclip />
          </InputGroupButton>
          <Popover onOpenChange={handleEmojiOpenChange}>
            <PopoverTrigger
              render={
                <InputGroupButton
                  size="icon-lg"
                  aria-label="Insert emoji"
                  className="cursor-pointer text-muted-foreground hover:bg-transparent hover:text-foreground aria-expanded:bg-transparent aria-expanded:text-foreground dark:hover:bg-transparent"
                />
              }
            >
              <Smile />
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="start"
              className="w-fit gap-0 p-0"
            >
              <EmojiPicker
                className="h-[21.375rem]"
                onEmojiSelect={({ emoji }) => handleEmojiSelect(emoji)}
              >
                <EmojiPickerSearch />
                <EmojiPickerContent />
                <EmojiPickerFooter />
              </EmojiPicker>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>

        <InputGroupAddon align="inline-end" className="self-end py-1.5">
          <InputGroupButton
            type="submit"
            size="icon-lg"
            variant="default"
            className="rounded-full"
            aria-label="Send message"
            disabled={!content.trim()}
          >
            <ArrowUp />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
