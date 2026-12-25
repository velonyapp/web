"use client"

import { useMutation } from "@tanstack/react-query"

import { requestEmailChange } from "@/services/request-email-change"

export function useRequestEmailChange() {
  return useMutation({
    mutationKey: ["users", "me", "requestEmailChange"],
    retry: false,
    mutationFn: (email: string) => requestEmailChange(email),
  })
}
