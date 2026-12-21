import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationSchema, toConversation } from "@/services/schemas"
import type { Conversation } from "@/types/conversation"

const GetConversationResponseSchema =
  ConversationSchema.transform(toConversation)

export async function getConversation(id: string): Promise<Conversation> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(id)}`
  )

  if (response.status === 404) {
    return {
      id,
      state: "missing",
      title: "",
      description: "",
      avatarUrl: null,
      createTime: new Date(0),
      updateTime: new Date(0),
    }
  }

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return GetConversationResponseSchema.parse(data)
}
