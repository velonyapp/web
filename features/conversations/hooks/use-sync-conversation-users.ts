"use client"

import { useDbClient } from "@tanstack/react-db"
import { useQuery } from "@tanstack/react-query"

import { conversationUsersCollection } from "@/collections/conversation-users"
import { lookupConversationUsers } from "@/services/lookup-conversation-users"
import type { ConversationUser } from "@/types/conversation-user"

export function conversationUserPlaceholderKey(
  conversationId: string,
  userId: string
) {
  return `user-${conversationId}-${userId}`
}

export function useSyncConversationUsers(
  conversationId: string,
  ids: string[]
) {
  const client = useDbClient()
  const collection = client.collection(conversationUsersCollection)
  const userIds = [...new Set(ids.filter(Boolean))].sort()

  const { data, ...query } = useQuery({
    queryKey: ["conversations", conversationId, "users", "sync", userIds],
    enabled: Boolean(conversationId) && userIds.length > 0,
    queryFn: async () => {
      const existingIds = new Set(
        Array.from(collection.values())
          .filter((member) => member.conversationId === conversationId)
          .map((member) => member.userId)
      )
      const missingIds = userIds.filter((userId) => !existingIds.has(userId))
      if (missingIds.length === 0) return null

      const pendingUsers = missingIds.map<ConversationUser>((userId) => ({
        id: conversationUserPlaceholderKey(conversationId, userId),
        conversationId,
        userId,
        role: "member",
        state: "pending",
        createTime: new Date(0),
        updateTime: new Date(0),
      }))

      collection.utils.applyPatches(
        pendingUsers.map((value) => ({ type: "update", value }))
      )

      try {
        const memberships = await lookupConversationUsers(
          conversationId,
          missingIds
        )
        const patches = pendingUsers.flatMap((pending) => {
          if (collection.get(pending.id)?.state !== "pending") return []

          const membership = memberships.get(pending.userId)
          return membership
            ? [
                { type: "delete" as const, key: pending.id },
                { type: "update" as const, value: membership },
              ]
            : [
                {
                  type: "update" as const,
                  value: { ...pending, state: "missing" as const },
                },
              ]
        })

        if (patches.length > 0) collection.utils.applyPatches(patches)
      } catch (error) {
        const rollback = pendingUsers
          .filter(({ id }) => collection.get(id)?.state === "pending")
          .map(({ id }) => ({ type: "delete" as const, key: id }))
        if (rollback.length > 0) collection.utils.applyPatches(rollback)

        throw error
      }

      return null
    },
  })

  return query
}
