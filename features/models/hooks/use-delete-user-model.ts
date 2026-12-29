"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { userModelsCollection } from "@/collections/user-models"
import { deleteUserModel } from "@/services/delete-user-model"

export function useDeleteUserModel() {
  const queryClient = useQueryClient()
  const client = useDbClient()
  const collection = client.collection(userModelsCollection)

  return useMutation({
    mutationKey: ["user-models", "delete"],
    retry: false,
    mutationFn: async (userModelId: string) => {
      const existing = collection.get(userModelId)
      const placeholderKey = existing ? `model-${existing.modelId}` : null

      collection.utils.applyPatches([
        ...(collection.has(userModelId)
          ? [{ type: "delete" as const, key: userModelId }]
          : []),
        ...(existing && placeholderKey
          ? [
              {
                type: "update" as const,
                value: {
                  ...existing,
                  id: placeholderKey,
                  state: "missing" as const,
                },
              },
            ]
          : []),
      ])

      try {
        await deleteUserModel(userModelId)

        void queryClient.invalidateQueries({
          queryKey: ["user-models", "list"],
        })
      } catch (error) {
        if (existing) {
          collection.utils.applyPatches([
            ...(placeholderKey && collection.has(placeholderKey)
              ? [{ type: "delete" as const, key: placeholderKey }]
              : []),
            {
              type: "update",
              value: existing,
            },
          ])
        }

        throw error
      }
    },
  })
}
