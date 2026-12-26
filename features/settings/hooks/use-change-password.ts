"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { changePassword } from "@/services/change-password"
import type { Authentication } from "@/types/authentication"

export function useChangePassword() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["users", "me", "authentication", "changePassword"],
    retry: false,
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string
      newPassword: string
    }) => changePassword(currentPassword, newPassword),
    onSuccess: (updated) => {
      queryClient.setQueryData<Authentication>(
        ["users", "me", "authentication"],
        updated
      )
    },
  })
}
