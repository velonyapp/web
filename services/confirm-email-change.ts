import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { UserSchema, toUser } from "@/services/schemas"
import type { User } from "@/types/user"

const ConfirmEmailChangeResponseSchema = UserSchema.transform(toUser)

export async function confirmEmailChange(token: string): Promise<User> {
  const response = await apiFetch("/api/users/me/email/confirm", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ConfirmEmailChangeResponseSchema.parse(data)
}
