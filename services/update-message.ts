import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { MessageSchema, toMessage } from "@/services/schemas"
import type { Message } from "@/types/message"

const UpdateMessageResponseSchema = MessageSchema.transform(toMessage)

export async function updateMessage(
  conversationId: string,
  messageId: string,
  content: string
): Promise<Message> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages/${encodeURIComponent(messageId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return UpdateMessageResponseSchema.parse(data)
}
