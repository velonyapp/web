"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { usersCollection } from "@/collections/users"
import { removeEmail } from "@/services/remove-email"
import type { User } from "@/types/user"

export function useRemoveEmail() {
  const queryClient = useQueryClient()
  const dbClient = useDbClient()
  const collection = dbClient.collection(usersCollection)

  return useMutation({
    mutationKey: ["users", "me", "removeEmail"],
    retry: false,
    mutationFn: () => removeEmail(),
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
