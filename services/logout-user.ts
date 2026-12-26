import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function logoutUser(): Promise<void> {
  const response = await apiFetch("/api/auth/logout", {
    method: "POST",
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
