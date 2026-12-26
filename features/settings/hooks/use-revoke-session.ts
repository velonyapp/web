"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { revokeSession } from "@/services/revoke-session"
import type { Session } from "@/types/session"

export function useRevokeSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["users", "me", "sessions", "revoke"],
    retry: false,
    mutationFn: (sessionId: string) => revokeSession(sessionId),
    onSuccess: (_data, sessionId) => {
      queryClient.setQueryData<Session[]>(["users", "me", "sessions"], (prev) =>
        prev ? prev.filter((session) => session.id !== sessionId) : prev
      )
    },
  })
}
