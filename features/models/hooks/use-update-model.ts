"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation } from "@tanstack/react-query"

import { modelsCollection } from "@/collections/models"
import { updateModel, type UpdateModelInput } from "@/services/update-model"

type UpdateModelVariables = UpdateModelInput & {
  modelId: string
}

export function useUpdateModel() {
  const client = useDbClient()
  const collection = client.collection(modelsCollection)

  return useMutation({
    mutationKey: ["models", "update"],
    retry: false,
    mutationFn: async ({ modelId, ...input }: UpdateModelVariables) => {
      const updated = await updateModel(modelId, input)

      collection.utils.applyPatches([
        {
          type: "update",
          value: updated,
        },
      ])

      return updated
    },
  })
}
