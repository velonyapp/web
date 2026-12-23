"use client"

import { useDbClient } from "@tanstack/react-db"
import { useSuspenseQuery } from "@tanstack/react-query"

import { usersCollection } from "@/collections/users"
import { KratosError } from "@/lib/api/errors"
import { getUser } from "@/services/get-user"

export function useMe() {
  const client = useDbClient()
  const collection = client.collection(usersCollection)

  return useSuspenseQuery({
    queryKey: ["users", "me"],
    staleTime: Infinity,
    queryFn: async () => {
      try {
        const user = await getUser("me")

        if (user.state === "missing") {
          if (
            typeof window !== "undefined" &&
            !window.location.pathname.startsWith("/onboarding")
          ) {
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.assign("/onboarding/signin")
          }

          return await new Promise<never>(() => {})
        }

        collection.utils.applyPatches([
          {
            type: "update",
            value: user,
          },
        ])

        return user
      } catch (error) {
        if (error instanceof KratosError && error.code === 401) {
          return await new Promise<never>(() => {})
        }

        throw error
      }
    },
  })
}
