import * as z from "zod"

import {
  KratosError,
  KratosErrorSchema,
  UserSchema,
  apiFetch,
  toUser,
} from "@/services/common"
import type { User } from "@/types/user"
import { userName } from "@/lib/api/resource-names"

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
    const json = await response.json().catch(() => undefined)
    const parsed = KratosErrorSchema.safeParse(json)
    throw new KratosError(
      response.status,
      parsed.success ? parsed.data : undefined
    )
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
