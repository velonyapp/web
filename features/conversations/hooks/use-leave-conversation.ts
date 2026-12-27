"use client"

import { useRouter } from "next/navigation"
import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationsCollection } from "@/collections/conversations"
import { leaveConversation } from "@/services/leave-conversation"

export function useLeaveConversation() {
  const router = useRouter()
  const client = useDbClient()
  const collection = client.collection(conversationsCollection)

  return useMutation({
    mutationKey: ["conversations", "leave"],
    retry: false,
    mutationFn: (conversationId: string) => leaveConversation(conversationId),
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
