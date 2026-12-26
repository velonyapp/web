"use client"

import { useQuery } from "@tanstack/react-query"

import { getAuthentication } from "@/services/get-authentication"

export function useAuthentication() {
  return useQuery({
    queryKey: ["users", "me", "authentication"],
    queryFn: getAuthentication,
  })
}
