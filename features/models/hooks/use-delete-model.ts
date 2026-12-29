"use client"

import { useRouter } from "next/navigation"
import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { modelsCollection } from "@/collections/models"
import { userModelsCollection } from "@/collections/user-models"
import { deleteModel } from "@/services/delete-model"

export function useDeleteModel() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const client = useDbClient()
  const modelCol = client.collection(modelsCollection)
  const userModelCol = client.collection(userModelsCollection)

  return useMutation({
    mutationKey: ["models", "delete"],
    retry: false,
    mutationFn: (modelId: string) => deleteModel(modelId),
    onSuccess: (_data, modelId) => {
      modelCol.utils.applyPatches([
        {
          type: "delete",
          key: modelId,
        },
      ])

      const matchingUserModelIds: string[] = []
      for (const item of userModelCol.values()) {
        if (item.modelId === modelId) {
          matchingUserModelIds.push(item.id)
        }
      }
      if (matchingUserModelIds.length > 0) {
        userModelCol.utils.applyPatches(
          matchingUserModelIds.map((key) => ({
            type: "delete" as const,
            key,
          }))
        )
      }

      void queryClient.invalidateQueries({
        queryKey: ["user-models", "list"],
      })

      router.replace("/m")
    },
  })
}
