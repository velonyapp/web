import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { MessageSchema, toMessage } from "@/services/schemas"
import type { Message } from "@/types/message"

const CreateMessageResponseSchema = MessageSchema.transform(toMessage)

export async function createMessage(
  conversationId: string,
  messageId: string,
  content: string
): Promise<Message> {
  const params = new URLSearchParams({ messageId })
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages?${params.toString()}`,
    {
      method: "POST",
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
  return CreateMessageResponseSchema.parse(data)
}
