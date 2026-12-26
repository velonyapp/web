"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { removePassword } from "@/services/remove-password"
import type { Authentication } from "@/types/authentication"

export function useRemovePassword() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["users", "me", "authentication", "removePassword"],
    retry: false,
    mutationFn: (currentPassword: string) => removePassword(currentPassword),
    onSuccess: (updated) => {
      queryClient.setQueryData<Authentication>(
        ["users", "me", "authentication"],
        updated
      )
    },
  })
}
