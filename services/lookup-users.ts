import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { userName } from "@/lib/api/resource-names"
import { UserSchema, toUser } from "@/services/schemas"
import type { User } from "@/types/user"

const LookupUsersResponseSchema = z.object({
  users: z.record(z.string(), UserSchema.transform(toUser)).default({}),
})

export async function lookupUsers(ids: string[]): Promise<Map<string, User>> {
  if (ids.length === 0) {
    return new Map()
  }

  const names = ids.map((id) => (id.startsWith("users/") ? id : `users/${id}`))
  const response = await apiFetch("/api/users/lookup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ names }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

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
