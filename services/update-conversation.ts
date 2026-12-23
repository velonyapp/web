import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ConversationSchema, toConversation } from "@/services/schemas"
import type { Conversation } from "@/types/conversation"

const UpdateConversationResponseSchema =
  ConversationSchema.transform(toConversation)

export type UpdateConversationInput = {
  title?: string
  description?: string
}

export async function updateConversation(
  conversationId: string,
  input: UpdateConversationInput
): Promise<Conversation> {
  const paths: string[] = []
  const body: UpdateConversationInput = {}

  if (input.title !== undefined) {
    paths.push("title")
    body.title = input.title
  }
  if (input.description !== undefined) {
    paths.push("description")
    body.description = input.description
  }

  const params = new URLSearchParams()
  if (paths.length > 0) {
    params.set("update_mask", paths.join(","))
  }

  const query = params.toString()
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}${query ? `?${query}` : ""}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return UpdateConversationResponseSchema.parse(data)
}
