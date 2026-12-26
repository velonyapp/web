"use client"

import { useQuery } from "@tanstack/react-query"

import { previewConversation } from "@/services/preview-conversation"
import type { ConversationPreview } from "@/types/conversation-invite"

export function usePreviewConversation(
  conversationId: string,
  code: string,
  initialData?: ConversationPreview
) {
  return useQuery({
    queryKey: ["conversations", conversationId, "preview", code],
    queryFn: () => previewConversation(conversationId, code),
    initialData,
    retry: false,
    staleTime: 30_000,
  })
}
