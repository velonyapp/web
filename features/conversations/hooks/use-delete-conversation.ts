"use client"

import { useRouter } from "next/navigation"
import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationsCollection } from "@/collections/conversations"
import { deleteConversation } from "@/services/delete-conversation"

export function useDeleteConversation() {
  const router = useRouter()
  const client = useDbClient()
  const collection = client.collection(conversationsCollection)

  return useMutation({
    mutationKey: ["conversations", "delete"],
    retry: false,
    mutationFn: (conversationId: string) => deleteConversation(conversationId),
    onSuccess: (_data, conversationId) => {
      collection.utils.applyPatches([
        {
          type: "delete",
          key: conversationId,
        },
      ])

      router.replace("/c")
    },
  })
}
