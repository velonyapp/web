import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationSchema, toConversation } from "@/services/schemas"
import type { Conversation } from "@/types/conversation"

const CreateConversationResponseSchema =
  ConversationSchema.transform(toConversation)

export type CreateConversationInput = {
  title: string
  description?: string
}

export async function createConversation({
  title,
  description,
}: CreateConversationInput): Promise<Conversation> {
  const response = await apiFetch("/api/conversations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title,
      ...(description !== undefined && { description }),
    }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return CreateConversationResponseSchema.parse(data)
}
