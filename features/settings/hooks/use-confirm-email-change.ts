"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { usersCollection } from "@/collections/users"
import { confirmEmailChange } from "@/services/confirm-email-change"
import type { User } from "@/types/user"

export function useConfirmEmailChange() {
  const queryClient = useQueryClient()
  const dbClient = useDbClient()
  const collection = dbClient.collection(usersCollection)

  return useMutation({
    mutationKey: ["users", "me", "confirmEmailChange"],
    retry: false,
    mutationFn: (token: string) => confirmEmailChange(token),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData<User>(["users", "me"], updatedUser)
      collection.utils.applyPatches([
        {
          type: "update",
          value: updatedUser,
        },
      ])
    },
  })
}
