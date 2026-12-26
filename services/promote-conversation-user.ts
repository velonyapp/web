import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationUserSchema, toConversationUser } from "@/services/schemas"
import type { ConversationUser } from "@/types/conversation-user"

const PromoteConversationUserResponseSchema =
  ConversationUserSchema.transform(toConversationUser)

export async function promoteConversationUser(
  conversationId: string,
  id: string
): Promise<ConversationUser> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/users/${encodeURIComponent(id)}/promote`,
    {
      method: "POST",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return PromoteConversationUserResponseSchema.parse(data)
}
