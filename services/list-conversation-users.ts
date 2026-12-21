import * as z from "zod"

import { ConversationUserSchema, toConversationUser } from "@/services/schemas"
import { conversationUsersMock } from "@/services/mock"
import type { ConversationUser } from "@/types/conversation-user"
import { conversationUserName } from "@/lib/api/resource-names"

type Cursor = {
  role: number
  time: string
  id: string
}

type Options = {
  pageSize?: number
  pageToken?: string
}

const roles = {
  owner: 1,
  admin: 2,
  member: 3,
}

const ListConversationUsersResponseSchema = z.object({
  conversationUsers: z.array(
    ConversationUserSchema.transform(toConversationUser)
  ),
  nextPageToken: z.string(),
})

export async function listConversationUsers(
  conversationId: string,
  options: Options = {}
): Promise<{
  conversationUsers: ConversationUser[]
  nextPageToken: string
}> {
  const response = await fetchMock(conversationId, options)
  const data: unknown = await response.json()
  return ListConversationUsersResponseSchema.parse(data)
}

async function fetchMock(
  conversationId: string,
  { pageSize = 20, pageToken = "" }: Options = {}
): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  if (!Number.isInteger(pageSize) || pageSize < 0) {
    throw new Error("Invalid conversation user page size")
  }

  pageSize = Math.min(pageSize || 20, 100)

  let cursor: Cursor | undefined

  if (pageToken) {
    try {
      cursor = JSON.parse(atob(pageToken.replace(/-/g, "+").replace(/_/g, "/")))

      if (
        typeof cursor?.role !== "number" ||
        ![1, 2, 3].includes(cursor.role) ||
        typeof cursor?.time !== "string" ||
        typeof cursor?.id !== "string" ||
        Number.isNaN(Date.parse(cursor.time))
      ) {
        throw new Error("Invalid cursor")
      }
    } catch {
      throw new Error("Invalid conversation user page token")
    }
  }

  const samples = [...conversationUsersMock.values()].filter(
    (sample) =>
      conversationUserName.match(sample.name).conversation.toString() ===
      conversationId
  )
  // The authenticated caller in this mock.
  const user = "users/0e276ae1-61d2-41d6-8293-d0be73112e85"

  if (!samples.some((sample) => sample.user === user)) {
    return Response.json({ conversationUsers: [], nextPageToken: "" })
  }

  const rows = samples
    .map((data) => ({
      data,
      conversationUser: toConversationUser(ConversationUserSchema.parse(data)),
    }))
    .filter(
      ({ conversationUser }) =>
        !cursor ||
        roles[conversationUser.role] > cursor.role ||
        (roles[conversationUser.role] === cursor.role &&
          (conversationUser.updateTime.getTime() >
            new Date(cursor.time).getTime() ||
            (conversationUser.updateTime.getTime() ===
              new Date(cursor.time).getTime() &&
              conversationUser.id > cursor.id)))
    )
    .sort(
      ({ conversationUser: a }, { conversationUser: b }) =>
        roles[a.role] - roles[b.role] ||
        a.updateTime.getTime() - b.updateTime.getTime() ||
        a.id.localeCompare(b.id)
    )
    .slice(0, pageSize + 1)

  const conversationUsers = rows.slice(0, pageSize)

  let nextPageToken = ""

  if (rows.length > pageSize) {
    const last =
      conversationUsers[conversationUsers.length - 1].conversationUser

    const nextCursor: Cursor = {
      role: roles[last.role],
      time: last.updateTime.toISOString(),
      id: last.id,
    }

    nextPageToken = btoa(JSON.stringify(nextCursor))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "")
  }

  return Response.json({
    conversationUsers: conversationUsers.map(({ data }) => data),
    nextPageToken,
  })
}
