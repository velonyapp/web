import * as z from "zod"

import { UserSchema, toUser } from "@/services/common"
import { usersMock } from "@/services/mock"
import type { User } from "@/types/user"
import { userName } from "@/lib/api/resource-names"

const LookupUsersResponseSchema = z.object({
  users: z.record(z.string(), UserSchema.transform(toUser)),
})

export async function lookupUsers(ids: string[]): Promise<Map<string, User>> {
  const names = ids.map((id) => (id.startsWith("users/") ? id : `users/${id}`))
  const response = await fetchMock(names)
  const data: unknown = await response.json()
  const { users } = LookupUsersResponseSchema.parse(data)
  const userMap = new Map<string, User>()

  for (const name of names) {
    userMap.set(
      name,
      users[name] ?? {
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

async function fetchMock(names: string[]): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const users = new Map<string, unknown>()

  for (const name of names) {
    const user = usersMock.get(name)
    if (user) users.set(name, user)
  }

  return Response.json({ users: Object.fromEntries(users) })
}
