"use client"

import { useQuery } from "@tanstack/react-query"
import { useDbClient } from "@tanstack/react-db"

import { modelsCollection } from "@/collections/models"
import { lookupModels } from "@/services/lookup-models"

export function useSyncModels(ids: string[]) {
  const client = useDbClient()
  const collection = client.collection(modelsCollection)

  const modelIds = [...new Set(ids)].sort()

  const { data, ...query } = useQuery({
    queryKey: ["models", "sync", modelIds],
    queryFn: async () => {
      const missingIds = modelIds.filter((id) => !collection.has(id))

      if (missingIds.length > 0) {
        collection.utils.applyPatches(
          missingIds.map((id) => ({
            type: "update",
            value: {
              id,
              userId: "",
              displayName: "",
              description: "",
              provider: "OPENAI_COMPATIBLE" as const,
              baseUrl: "",
              baseModel: "",
              apiKeySet: false,
              avatarUrl: null,
              createTime: new Date(0),
              updateTime: new Date(0),
              state: "pending" as const,
            },
          }))
        )

        try {
          const models = await lookupModels(missingIds)

          collection.utils.applyPatches(
            Array.from(models.values(), (value) => ({
              type: "update",
              value,
            }))
          )
        } catch (error) {
          collection.utils.applyPatches(
            missingIds.map((id) => ({
              type: "delete",
              key: id,
            }))
          )

          throw error
        }
      }

      return null
    },
  })

  return query
}
