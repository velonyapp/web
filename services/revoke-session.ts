import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function revokeSession(id: string): Promise<void> {
  const response = await apiFetch(
    `/api/users/me/sessions/${encodeURIComponent(id)}/revoke`,
    {
      method: "POST",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
