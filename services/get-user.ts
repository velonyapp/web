import {
  KratosError,
  KratosErrorSchema,
  UserSchema,
  apiFetch,
  toUser,
} from "@/services/common"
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
    const json = await response.json().catch(() => undefined)
    const parsed = KratosErrorSchema.safeParse(json)
    throw new KratosError(
      response.status,
      parsed.success ? parsed.data : undefined
    )
  }

  const data: unknown = await response.json()
  return GetUserResponseSchema.parse(data)
}
