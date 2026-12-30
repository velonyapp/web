import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function deleteConversationAgent(
  conversationId: string,
  id: string
): Promise<void> {
  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/agents/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
