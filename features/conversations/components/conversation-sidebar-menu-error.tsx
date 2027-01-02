"use client"

import { AlertCircle, RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

type ConversationSidebarMenuErrorProps = {
  error: unknown
  isFetching: boolean
  onRetry: () => void
}

export function ConversationSidebarMenuError({
  error,
  isFetching,
  onRetry,
}: ConversationSidebarMenuErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center"
    >
      <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
        <AlertCircle className="size-4" />
      </div>
      <div className="max-w-52 space-y-0.5">
        <p className="text-xs font-medium text-foreground">
          Couldn&apos;t load conversations
        </p>
        <p className="text-[0.6875rem] text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Something went wrong. Please try again."}
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-1 cursor-pointer"
        disabled={isFetching}
        onClick={onRetry}
      >
        {isFetching ? <Spinner /> : <RotateCw />}
        Retry
      </Button>
    </div>
  )
}
