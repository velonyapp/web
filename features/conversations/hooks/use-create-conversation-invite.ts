"use client"

import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { conversationInvitesQueryKey } from "@/features/conversations/hooks/use-conversation-invites"
import {
  createConversationInvite,
  type CreateConversationInviteInput,
} from "@/services/create-conversation-invite"
import type { ConversationInvite } from "@/types/conversation-invite"

type InvitesPage = {
  conversationInvites: ConversationInvite[]
  nextPageToken: string
}

export function useCreateConversationInvite(conversationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["conversations", conversationId, "invites", "create"],
    retry: false,
    mutationFn: (input: CreateConversationInviteInput = {}) =>
      createConversationInvite(conversationId, input),
    onSuccess: (createdInvite) => {
      const activeKey = conversationInvitesQueryKey(conversationId, "active")

      queryClient.setQueryData<InfiniteData<InvitesPage, string>>(
        activeKey,
        (previous) => {
          if (!previous || previous.pages.length === 0) {
            return {
              pages: [
                {
                  conversationInvites: [createdInvite],
                  nextPageToken: "",
                },
              ],
              pageParams: [""],
            }
          }

          const [firstPage, ...restPages] = previous.pages
          return {
            ...previous,
            pages: [
              {
                ...firstPage,
                conversationInvites: [
                  createdInvite,
                  ...firstPage.conversationInvites.filter(
                    (invite) => invite.id !== createdInvite.id
                  ),
                ],
              },
              ...restPages,
            ],
          }
        }
      )

      void queryClient.invalidateQueries({
        queryKey: ["conversations", conversationId, "invites"],
      })
    },
  })
}
