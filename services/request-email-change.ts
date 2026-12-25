import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function requestEmailChange(email: string): Promise<void> {
  const response = await apiFetch("/api/users/me/email/request", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
