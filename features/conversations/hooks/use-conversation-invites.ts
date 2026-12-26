"use client"

import { useInfiniteQuery } from "@tanstack/react-query"

import { listConversationInvites } from "@/services/list-conversation-invites"

export type ConversationInviteStatusFilter = "active" | "inactive"

export function conversationInvitesQueryKey(
  conversationId: string,
  status: ConversationInviteStatusFilter
) {
  return ["conversations", conversationId, "invites", status] as const
}

export function useConversationInvites(
  conversationId: string,
  status: ConversationInviteStatusFilter,
  options: { enabled?: boolean } = {}
) {
  return useInfiniteQuery({
    queryKey: conversationInvitesQueryKey(conversationId, status),
    initialPageParam: "",
    enabled: options.enabled ?? true,
    staleTime: 30_000,
    queryFn: ({ pageParam }) =>
      listConversationInvites(conversationId, {
        active: status === "active",
        pageToken: pageParam || undefined,
      }),
    getNextPageParam: (lastPage) => lastPage.nextPageToken || undefined,
  })
}
