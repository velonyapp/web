import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { AuthenticationSchema, toAuthentication } from "@/services/schemas"
import type { Authentication } from "@/types/authentication"

const GetAuthenticationResponseSchema =
  AuthenticationSchema.transform(toAuthentication)

export async function getAuthentication(): Promise<Authentication> {
  const response = await apiFetch("/api/users/me/authentication")

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return GetAuthenticationResponseSchema.parse(data)
}
