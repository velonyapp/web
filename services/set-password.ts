import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { AuthenticationSchema, toAuthentication } from "@/services/schemas"
import type { Authentication } from "@/types/authentication"

const SetPasswordResponseSchema =
  AuthenticationSchema.transform(toAuthentication)

export async function setPassword(password: string): Promise<Authentication> {
  const response = await apiFetch("/api/users/me/authentication/set-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return SetPasswordResponseSchema.parse(data)
}
