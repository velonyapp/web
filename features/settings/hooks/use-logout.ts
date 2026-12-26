"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { logoutUser } from "@/services/logout-user"

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["auth", "logout"],
    retry: false,
    mutationFn: logoutUser,
    onSuccess: () => {
      queryClient.clear()
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/onboarding/signin")
    },
  })
}
