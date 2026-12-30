"use client"

import { useDbClient } from "@tanstack/react-db"
import { useInfiniteQuery } from "@tanstack/react-query"

import { userModelsCollection } from "@/collections/user-models"
import { listUserModels } from "@/services/list-user-models"

export function useSyncUserModelList() {
  const client = useDbClient()
  const collection = client.collection(userModelsCollection)

  const { data, ...query } = useInfiniteQuery({
    queryKey: ["user-models", "list"],
    initialPageParam: "",
    queryFn: async ({ pageParam }) => {
      const page = await listUserModels({
        pageToken: pageParam,
      })

      collection.utils.applyPatches(
        page.userModels.flatMap((value) => {
          const placeholderKey = `model-${value.modelId}`
          return [
            ...(collection.has(placeholderKey)
              ? [{ type: "delete" as const, key: placeholderKey }]
              : []),
            { type: "update" as const, value },
          ]
        })
      )

      return { nextPageToken: page.nextPageToken }
    },
    getNextPageParam: (lastPage) => lastPage.nextPageToken || undefined,
  })

  return query
}
