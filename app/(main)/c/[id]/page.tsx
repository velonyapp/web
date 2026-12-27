"use client"

import * as React from "react"
import { cn } from "cn"
import { useSubSidebar } from "@/components/ui/sub-sidebar"
import { useRedirect } from "@/hooks/use-redirect"
import { ConversationActionsProvider } from "@/features/conversations/components/conversation-actions-provider"
import { ConversationContent } from "@/features/conversations/components/conversation-content"
import {
  ConversationHeader,
  ConversationHeaderSkeleton,
} from "@/features/conversations/components/conversation-header"
import { ConversationDetails } from "@/features/conversations/components/conversation-details"
import { useConversation } from "@/features/conversations/hooks/use-conversation"
import { useSyncConversation } from "@/features/conversations/hooks/use-sync-conversation"
import { useSyncConversationMe } from "@/features/conversations/hooks/use-sync-conversation-me"

type ConversationPageProps = {
  params: Promise<{ id: string }>
}

export default function ConversationPage({ params }: ConversationPageProps) {
  const { id } = React.use(params)
  const { open: detailsOpen, setOpen: setDetailsOpen } = useSubSidebar()

  const { data: conversation } = useConversation(id)

  useSyncConversation(id)
  useSyncConversationMe(id)

  useRedirect(conversation?.state === "missing", "/")

  if (conversation?.state === "missing") {
    return null
  }

  return (
    <ConversationActionsProvider key={id} conversationId={id}>
      <div className="@container flex h-full min-h-0 min-w-0">
        <main
          className={cn(
            "flex h-full min-h-0 min-w-0 flex-1 flex-col",
            detailsOpen && "@max-2xl:hidden"
          )}
        >
          {conversation === undefined || conversation.state === "pending" ? (
            <ConversationHeaderSkeleton />
          ) : conversation.state === "ready" ? (
            <ConversationHeader
              conversation={conversation}
              className="cursor-pointer"
              onClick={() => setDetailsOpen((open) => !open)}
            />
          ) : null}

          <ConversationContent conversationId={id} />
        </main>

        <ConversationDetails
          key={id}
          conversationId={id}
          onClose={() => setDetailsOpen(false)}
        />
      </div>
    </ConversationActionsProvider>
  )
}
