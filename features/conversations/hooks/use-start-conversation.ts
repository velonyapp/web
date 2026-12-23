"use client"

import { useRouter } from "next/navigation"
import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { conversationsCollection } from "@/collections/conversations"
import { messagesCollection } from "@/collections/messages"
import { useMe } from "@/hooks/use-me"
import { createConversation } from "@/services/create-conversation"
import { createMessage } from "@/services/create-message"

function deriveTitle(content: string): string {
  const firstLine =
    content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line.length > 0) ?? ""

  const title = Array.from(firstLine).slice(0, 100).join("").trim()
  return title || "New conversation"
}

export function useStartConversation() {
  const router = useRouter()
  const { data: me } = useMe()
  const client = useDbClient()
  const conversations = client.collection(conversationsCollection)
  const messages = client.collection(messagesCollection)

  return useMutation({
    mutationKey: ["conversations", "create"],
    retry: false,
    mutationFn: async (content: string) => {
      const conversation = await createConversation({
        title: deriveTitle(content),
      })

      conversations.utils.applyPatches([
        {
          type: "insert",
          value: conversation,
        },
      ])

      const messageId = crypto.randomUUID()
      const now = new Date()

      messages.utils.applyPatches([
        {
          type: "insert",
          value: {
            id: messageId,
            conversationId: conversation.id,
            userId: me.id,
            content,
            state: "creating",
            createTime: now,
            updateTime: now,
          },
        },
      ])

      router.push(`/c/${conversation.id}`)

      try {
        const message = await createMessage(conversation.id, messageId, content)

        messages.utils.applyPatches([
          {
            type: "update",
            value: {
              ...message,
              state: "ready",
            },
          },
        ])
      } catch (error) {
        messages.utils.applyPatches([
          {
            type: "delete",
            key: messageId,
          },
        ])

        throw error
      }

      return conversation
    },
  })
}
