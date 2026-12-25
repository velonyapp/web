"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { usersCollection } from "@/collections/users"
import { changeUsername } from "@/services/change-username"
import type { User } from "@/types/user"

export function useChangeUsername() {
  const queryClient = useQueryClient()
  const dbClient = useDbClient()
  const collection = dbClient.collection(usersCollection)

  return useMutation({
    mutationKey: ["users", "me", "changeUsername"],
    retry: false,
    mutationFn: (username: string) => changeUsername(username),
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
