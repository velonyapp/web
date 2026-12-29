"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { userAgentsCollection } from "@/collections/user-agents"

export function useUserAgentList() {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ userAgent: userAgentsCollection })
        .where(({ userAgent }) => eq(userAgent.state, "ready"))
        .orderBy(({ userAgent }) => userAgent.createTime, "desc")
        .orderBy(({ userAgent }) => userAgent.id, "desc"),
  })
}
