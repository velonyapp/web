"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { setPassword } from "@/services/set-password"
import type { Authentication } from "@/types/authentication"

export function useSetPassword() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["users", "me", "authentication", "setPassword"],
    retry: false,
    mutationFn: (password: string) => setPassword(password),
    onSuccess: (updated) => {
      queryClient.setQueryData<Authentication>(
        ["users", "me", "authentication"],
        updated
      )
    },
  })
}
