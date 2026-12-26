"use client"

import { useRouter } from "next/navigation"
import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationsCollection } from "@/collections/conversations"
import { joinConversation } from "@/services/join-conversation"

export function useJoinConversation(conversationId: string, code: string) {
  const router = useRouter()
  const client = useDbClient()
  const conversations = client.collection(conversationsCollection)

  return useMutation({
    mutationKey: ["conversations", conversationId, "join", code],
    retry: false,
    mutationFn: () => joinConversation(conversationId, code),
    onSuccess: (conversation) => {
      try {
        conversations.utils.applyPatches([
          {
            type: "update",
            value: conversation,
          },
        ])
      } catch {
        // Collection sync may not be mounted yet on the standalone invite route.
      }

      router.replace(`/c/${encodeURIComponent(conversation.id)}`)
    },
  })
}
