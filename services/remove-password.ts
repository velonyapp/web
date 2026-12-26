import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { AuthenticationSchema, toAuthentication } from "@/services/schemas"
import type { Authentication } from "@/types/authentication"

const RemovePasswordResponseSchema =
  AuthenticationSchema.transform(toAuthentication)

export async function removePassword(
  currentPassword: string
): Promise<Authentication> {
  const response = await apiFetch(
    "/api/users/me/authentication/remove-password",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ currentPassword }),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return RemovePasswordResponseSchema.parse(data)
}
