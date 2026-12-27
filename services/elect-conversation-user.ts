import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationUserSchema, toConversationUser } from "@/services/schemas"
import type { ConversationUser } from "@/types/conversation-user"

const ElectConversationUserResponseSchema =
  ConversationUserSchema.transform(toConversationUser)

export async function electConversationUser(
  conversationId: string,
  id: string
): Promise<ConversationUser> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/users/${encodeURIComponent(id)}/elect`,
    {
      method: "POST",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ElectConversationUserResponseSchema.parse(data)
}
