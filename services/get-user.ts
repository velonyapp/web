import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { UserSchema, toUser } from "@/services/schemas"
import type { User } from "@/types/user"

const GetUserResponseSchema = UserSchema.transform(toUser)

export async function getUser(id: string): Promise<User> {
  const response = await apiFetch(`/api/users/${encodeURIComponent(id)}`)

  if (response.status === 404) {
    return {
      id,
      state: "missing",
      username: "",
      email: null,
      avatarUrl: null,
      createTime: new Date(0),
    }
  }

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return GetUserResponseSchema.parse(data)
}
