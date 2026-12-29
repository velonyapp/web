"use client"

import { useDbClient } from "@tanstack/react-db"
import { useQuery } from "@tanstack/react-query"

import { userModelsCollection } from "@/collections/user-models"
import { useMe } from "@/hooks/use-me"
import { listUserModels } from "@/services/list-user-models"

export function useSyncUserModel(modelId: string, enabled = true) {
  const { data: me } = useMe()
  const client = useDbClient()
  const collection = client.collection(userModelsCollection)

  return useQuery({
    queryKey: ["user-models", "model", modelId],
    enabled: enabled && Boolean(modelId),
    queryFn: async () => {
      const exists = Array.from(collection.values()).some(
        (um) => um.modelId === modelId && um.state === "ready"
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
          const { userModels } = await listUserModels({
            modelId,
            pageSize: 1,
          })

          const userModel = userModels[0]
          if (userModel) {
            collection.utils.applyPatches([
              {
                type: "delete",
                key: placeholderKey,
              },
              {
                type: "update",
                value: userModel,
              },
            ])
          } else {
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
