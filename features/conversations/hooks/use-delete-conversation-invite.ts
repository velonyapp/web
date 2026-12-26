"use client"

import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { conversationInvitesQueryKey } from "@/features/conversations/hooks/use-conversation-invites"
import { deleteConversationInvite } from "@/services/delete-conversation-invite"
import type { ConversationInvite } from "@/types/conversation-invite"

type InvitesPage = {
  conversationInvites: ConversationInvite[]
  nextPageToken: string
}

export function useDeleteConversationInvite(conversationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["conversations", conversationId, "invites", "delete"],
    retry: false,
    mutationFn: (inviteId: string) =>
      deleteConversationInvite(conversationId, inviteId),
    onMutate: async (inviteId) => {
      const activeKey = conversationInvitesQueryKey(conversationId, "active")
      const inactiveKey = conversationInvitesQueryKey(
        conversationId,
        "inactive"
      )

      await queryClient.cancelQueries({
        queryKey: ["conversations", conversationId, "invites"],
      })

      const previousActive =
        queryClient.getQueryData<InfiniteData<InvitesPage, string>>(activeKey)
      const previousInactive =
        queryClient.getQueryData<InfiniteData<InvitesPage, string>>(inactiveKey)

      const removeFromData = (
        data: InfiniteData<InvitesPage, string> | undefined
      ) => {
        if (!data) return data
        return {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            conversationInvites: page.conversationInvites.filter(
              (invite) => invite.id !== inviteId
            ),
          })),
        }
      }

      queryClient.setQueryData(activeKey, removeFromData)
      queryClient.setQueryData(inactiveKey, removeFromData)

      return { previousActive, previousInactive }
    },
    onError: (_error, _inviteId, context) => {
      if (!context) return
      if (context.previousActive !== undefined) {
        queryClient.setQueryData(
          conversationInvitesQueryKey(conversationId, "active"),
          context.previousActive
        )
      }
      if (context.previousInactive !== undefined) {
        queryClient.setQueryData(
          conversationInvitesQueryKey(conversationId, "inactive"),
          context.previousInactive
        )
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: ["conversations", conversationId, "invites"],
      })
    },
  })
}
