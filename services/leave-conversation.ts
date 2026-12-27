import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function leaveConversation(
  conversationId: string
): Promise<void> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/leave`,
    {
      method: "POST",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
