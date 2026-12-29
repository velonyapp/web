"use client"

import { useDbClient } from "@tanstack/react-db"
import { useQuery } from "@tanstack/react-query"

import { userAgentsCollection } from "@/collections/user-agents"
import { useMe } from "@/hooks/use-me"
import { listUserAgents } from "@/services/list-user-agents"

export function useSyncUserAgent(agentId: string, enabled = true) {
  const { data: me } = useMe()
  const client = useDbClient()
  const collection = client.collection(userAgentsCollection)

  return useQuery({
    queryKey: ["user-agents", "agent", agentId],
    enabled: enabled && Boolean(agentId),
    queryFn: async () => {
      const exists = Array.from(collection.values()).some(
        (ua) => ua.agentId === agentId && ua.state === "ready"
      )

      if (!exists) {
        const placeholderKey = `agent-${agentId}`

        collection.utils.applyPatches([
          {
            type: "update",
            value: {
              id: placeholderKey,
              userId: me.id,
              agentId,
              state: "pending",
              createTime: new Date(0),
              updateTime: new Date(0),
            },
          },
        ])

        try {
          const { userAgents } = await listUserAgents({
            agentId,
            pageSize: 1,
          })

          const userAgent = userAgents[0]
          if (userAgent) {
            collection.utils.applyPatches([
              {
                type: "delete",
                key: placeholderKey,
              },
              {
                type: "update",
                value: userAgent,
              },
            ])
          } else {
            collection.utils.applyPatches([
              {
                type: "update",
                value: {
                  id: placeholderKey,
                  userId: me.id,
                  agentId,
                  state: "missing",
                  createTime: new Date(0),
                  updateTime: new Date(0),
                },
              },
            ])
          }
        } catch (error) {
          collection.utils.applyPatches([
            {
              type: "delete",
              key: placeholderKey,
            },
          ])

          throw error
        }
      }

      return null
    },
  })
}
