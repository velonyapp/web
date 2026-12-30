import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { userName } from "@/lib/api/resource-names"
import { ConversationUserSchema, toConversationUser } from "@/services/schemas"
import type { ConversationUser } from "@/types/conversation-user"

const LookupConversationUsersResponseSchema = z.object({
  conversationUsers: z
    .record(z.string(), ConversationUserSchema.transform(toConversationUser))
    .default({}),
})

const MAX_BATCH_SIZE = 100

export async function lookupConversationUsers(
  conversationId: string,
  userIds: string[]
): Promise<Map<string, ConversationUser>> {
  const memberships = new Map<string, ConversationUser>()

  for (let offset = 0; offset < userIds.length; offset += MAX_BATCH_SIZE) {
    const ids = userIds.slice(offset, offset + MAX_BATCH_SIZE)
    const users = ids.map((id) => userName.render({ user: id }))
    const response = await apiFetch(
      `/api/conversations/${encodeURIComponent(conversationId)}/users/lookup`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ users }),
      }
    )

    if (!response.ok) throw await KratosError.fromResponse(response)

    const { conversationUsers } = LookupConversationUsersResponseSchema.parse(
      await response.json()
    )
    for (const membership of Object.values(conversationUsers)) {
      memberships.set(membership.userId, membership)
    }
  }

  return memberships
}
