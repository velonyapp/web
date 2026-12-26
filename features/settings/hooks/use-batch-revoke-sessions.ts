"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { batchRevokeSessions } from "@/services/batch-revoke-sessions"
import type { Session } from "@/types/session"

export function useBatchRevokeSessions() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["users", "me", "sessions", "batchRevoke"],
    retry: false,
    mutationFn: (sessionIds: string[]) => batchRevokeSessions(sessionIds),
    onSuccess: (_data, sessionIds) => {
      const revoked = new Set(sessionIds)
      queryClient.setQueryData<Session[]>(["users", "me", "sessions"], (prev) =>
        prev ? prev.filter((session) => !revoked.has(session.id)) : prev
      )
    },
  })
}
