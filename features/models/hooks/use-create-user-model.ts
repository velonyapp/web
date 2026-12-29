"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { userModelsCollection } from "@/collections/user-models"
import { createUserModel } from "@/services/create-user-model"

export function useCreateUserModel() {
  const queryClient = useQueryClient()
  const client = useDbClient()
  const collection = client.collection(userModelsCollection)

  return useMutation({
    mutationKey: ["user-models", "create"],
    retry: false,
    mutationFn: (modelId: string) => createUserModel(modelId),
    onSuccess: (userModel) => {
      const placeholderKey = `model-${userModel.modelId}`

      collection.utils.applyPatches([
        ...(collection.has(placeholderKey)
          ? [{ type: "delete" as const, key: placeholderKey }]
          : []),
        {
          type: "update",
          value: userModel,
        },
      ])

      void queryClient.invalidateQueries({
        queryKey: ["user-models", "list"],
      })
    },
  })
}
