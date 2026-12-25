import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { UserSchema, toUser } from "@/services/schemas"
import type { User } from "@/types/user"

const ChangeUsernameResponseSchema = UserSchema.transform(toUser)

export async function changeUsername(username: string): Promise<User> {
  const response = await apiFetch("/api/users/me/username", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ChangeUsernameResponseSchema.parse(data)
}
