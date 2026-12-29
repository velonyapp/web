import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function deleteUserAgent(userAgentId: string): Promise<void> {
  const response = await apiFetch(
    `/api/users/me/agents/${encodeURIComponent(userAgentId)}`,
    {
      method: "DELETE",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}

