import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationSchema, toConversation } from "@/services/schemas"
import type { Conversation } from "@/types/conversation"

const JoinConversationResponseSchema =
  ConversationSchema.transform(toConversation)

export async function joinConversation(
  conversationId: string,
  code: string
): Promise<Conversation> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/join`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code }),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return JoinConversationResponseSchema.parse(data)
}
