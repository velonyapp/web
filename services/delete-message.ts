import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function deleteMessage(
  conversationId: string,
  messageId: string
): Promise<void> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/messages/${encodeURIComponent(messageId)}`,
    {
      method: "DELETE",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
