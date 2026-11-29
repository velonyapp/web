import { toUser } from "@/features/identity/api/mappers"
import { sampleUsers } from "@/features/identity/samples/users"
import type { User } from "@/features/identity/types/user"

export async function getUser(id: string): Promise<User> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const user = sampleUsers.get(`users/${id}`)

  if (!user) {
    return {
      id,
      state: "missing",
      username: "",
      email: null,
      avatarUrl: null,
      createTime: new Date(0),
    }
  }

  return toUser(user)
}
