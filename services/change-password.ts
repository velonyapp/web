import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { AuthenticationSchema, toAuthentication } from "@/services/schemas"
import type { Authentication } from "@/types/authentication"

const ChangePasswordResponseSchema =
  AuthenticationSchema.transform(toAuthentication)

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<Authentication> {
  const response = await apiFetch(
    "/api/users/me/authentication/change-password",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ChangePasswordResponseSchema.parse(data)
}
