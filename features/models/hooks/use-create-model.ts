"use client"

import { useRouter } from "next/navigation"
import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { modelsCollection } from "@/collections/models"
import { createModel, type CreateModelInput } from "@/services/create-model"

export function useCreateModel() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const client = useDbClient()
  const collection = client.collection(modelsCollection)

  return useMutation({
    mutationKey: ["models", "create"],
    retry: false,
    mutationFn: (input: CreateModelInput) => createModel(input),
    onSuccess: (model) => {
      collection.utils.applyPatches([
        {
          type: "update",
          value: model,
        },
      ])

      void queryClient.invalidateQueries({
        queryKey: ["user-models", "list"],
      })

      router.push(`/m/${model.id}`)
    },
  })
}
