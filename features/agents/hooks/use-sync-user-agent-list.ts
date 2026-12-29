"use client"

import { useDbClient } from "@tanstack/react-db"
import { useInfiniteQuery } from "@tanstack/react-query"

import { userAgentsCollection } from "@/collections/user-agents"
import { listUserAgents } from "@/services/list-user-agents"

export function useSyncUserAgentList() {
  const client = useDbClient()
  const collection = client.collection(userAgentsCollection)

  const { data, ...query } = useInfiniteQuery({
    queryKey: ["user-agents", "list"],
    initialPageParam: "",
    queryFn: async ({ pageParam }) => {
      const page = await listUserAgents({
        pageToken: pageParam,
      })

      collection.utils.applyPatches(
        page.userAgents.map((value) => ({
          type: "update",
          value,
        }))
      )

      return { nextPageToken: page.nextPageToken }
    },
    getNextPageParam: (lastPage) => lastPage.nextPageToken || undefined,
  })

  return query
}
