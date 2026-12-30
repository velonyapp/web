"use client"

import { useDbClient } from "@tanstack/react-db"
import { useQuery } from "@tanstack/react-query"

import { userModelsCollection } from "@/collections/user-models"
import { useMe } from "@/hooks/use-me"
import { lookupUserModels } from "@/services/lookup-user-models"

export function useSyncUserModel(modelId: string, enabled = true) {
  const { data: me } = useMe()
  const client = useDbClient()
  const collection = client.collection(userModelsCollection)

  const { data, ...query } = useQuery({
    queryKey: ["user-models", "model", modelId],
    enabled: enabled && Boolean(modelId),
    queryFn: async () => {
      const exists = Array.from(collection.values()).some(
        (um) => um.modelId === modelId
      )

      if (!exists) {
        const placeholderKey = `model-${modelId}`

        collection.utils.applyPatches([
          {
            type: "update",
            value: {
              id: placeholderKey,
              userId: me.id,
              modelId,
              state: "pending",
              createTime: new Date(0),
              updateTime: new Date(0),
            },
          },
        ])

        try {
          const userModels = await lookupUserModels([modelId])
          const userModel = userModels.get(modelId)

          if (userModel) {
            collection.utils.applyPatches([
              ...(collection.has(placeholderKey)
                ? [{ type: "delete" as const, key: placeholderKey }]
                : []),
              {
                type: "update",
                value: userModel,
              },
            ])
          } else if (collection.has(placeholderKey)) {
            collection.utils.applyPatches([
              {
                type: "update",
                value: {
                  id: placeholderKey,
                  userId: me.id,
                  modelId,
                  state: "missing",
                  createTime: new Date(0),
                  updateTime: new Date(0),
                },
              },
            ])
          }
        } catch (error) {
          if (collection.has(placeholderKey)) {
            collection.utils.applyPatches([
              {
                type: "delete",
                key: placeholderKey,
              },
            ])
          }

          throw error
        }
      }

      return null
    },
  })

  return query
}
