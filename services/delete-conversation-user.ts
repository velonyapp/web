import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function deleteConversationUser(
  conversationId: string,
  id: string
): Promise<void> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/users/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
