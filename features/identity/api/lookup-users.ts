import { toUser } from "@/features/identity/api/mappers"
import { sampleUsers } from "@/features/identity/samples/users"
import type { User } from "@/features/identity/types/user"
import { userName } from "@/lib/api/resource-names"

export async function lookupUsers(
  ids: string[]
): Promise<Map<string, User>> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const userMap = new Map<string, User>()

  for (const id of ids) {
    const name = id.startsWith("users/") ? id : `users/${id}`
    const user = sampleUsers.get(name)

    userMap.set(
      name,
      user
        ? toUser(user)
        : {
            id: userName.match(name).user.toString(),
            state: "missing",
            username: "",
            email: null,
            avatarUrl: null,
            createTime: new Date(0),
          }
    )
  }

  return userMap
}
