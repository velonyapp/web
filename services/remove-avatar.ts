import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { UserSchema, toUser } from "@/services/schemas"
import type { User } from "@/types/user"

const RemoveAvatarResponseSchema = UserSchema.transform(toUser)

export async function removeAvatar(): Promise<User> {
  const response = await apiFetch("/api/users/me/avatar", {
    method: "DELETE",
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return RemoveAvatarResponseSchema.parse(data)
}
