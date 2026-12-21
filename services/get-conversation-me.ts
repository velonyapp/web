import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationUserSchema, toConversationUser } from "@/services/schemas"
import type { ConversationUser } from "@/types/conversation-user"

const GetConversationMeResponseSchema =
  ConversationUserSchema.transform(toConversationUser)

export async function getConversationMe(
  conversationId: string
): Promise<ConversationUser> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/users/me`
  )

  if (response.status === 404) {
    return {
      id: "me",
      conversationId,
      userId: "",
      role: "member",
      state: "missing",
      createTime: new Date(0),
      updateTime: new Date(0),
    }
  }

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return GetConversationMeResponseSchema.parse(data)
}
