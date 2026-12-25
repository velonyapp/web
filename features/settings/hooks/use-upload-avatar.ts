"use client"

import { useDbClient } from "@tanstack/react-db"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { usersCollection } from "@/collections/users"
import { uploadAvatar } from "@/services/upload-avatar"
import type { User } from "@/types/user"

export function useUploadAvatar() {
  const queryClient = useQueryClient()
  const dbClient = useDbClient()
  const collection = dbClient.collection(usersCollection)

  return useMutation({
    mutationKey: ["users", "me", "uploadAvatar"],
    retry: false,
    mutationFn: (file: File) => uploadAvatar(file),
    onSuccess: (avatarUrl) => {
      const current = queryClient.getQueryData<User>(["users", "me"])
      if (!current) return

      const updatedUser: User = {
        ...current,
        avatarUrl,
      }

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
