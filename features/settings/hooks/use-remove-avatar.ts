"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { usersCollection } from "@/collections/users"
import { removeAvatar } from "@/services/remove-avatar"
import type { User } from "@/types/user"

export function useRemoveAvatar() {
  const queryClient = useQueryClient()
  const dbClient = useDbClient()
  const collection = dbClient.collection(usersCollection)

  return useMutation({
    mutationKey: ["users", "me", "removeAvatar"],
    retry: false,
    mutationFn: () => removeAvatar(),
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
