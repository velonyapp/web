"use client"

import { useQuery } from "@tanstack/react-query"
import { useDbClient } from "@tanstack/react-db"

import { modelsCollection } from "@/collections/models"
import { getModel } from "@/services/get-model"

export function useSyncModel(id: string) {
  const client = useDbClient()
  const collection = client.collection(modelsCollection)

  const { data, ...query } = useQuery({
    queryKey: ["models", id],
    queryFn: async () => {
      const existing = collection.get(id)

      if (!existing) {
        collection.utils.applyPatches([
          {
            type: "update",
            value: {
              id,
              userId: "",
              displayName: "",
              description: "",
              provider: "OPENAI_COMPATIBLE",
              baseUrl: "",
              baseModel: "",
              apiKeySet: false,
              avatarUrl: null,
              createTime: new Date(0),
              updateTime: new Date(0),
              state: "pending",
            },
          },
        ])
      }

      try {
        const model = await getModel(id)

        collection.utils.applyPatches([
          {
            type: "update",
            value: model,
          },
        ])
      } catch (error) {
        if (!existing) {
          collection.utils.applyPatches([
            {
              type: "delete",
              key: id,
            },
          ])
        }

        throw error
      }

      return null
    },
  })

  return query
}
