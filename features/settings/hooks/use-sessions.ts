"use client"

import { useQuery } from "@tanstack/react-query"

import { listSessions } from "@/services/list-sessions"

export function useSessions() {
  return useQuery({
    queryKey: ["users", "me", "sessions"],
    queryFn: listSessions,
  })
}
