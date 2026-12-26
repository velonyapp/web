import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function batchRevokeSessions(ids: string[]): Promise<void> {
  if (ids.length === 0) {
    return
  }

  const names = ids.map((id) =>
    id.startsWith("users/") ? id : `users/me/sessions/${id}`
  )
  const response = await apiFetch("/api/users/me/sessions/batch-revoke", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ names }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
