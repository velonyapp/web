"use client"

import {
  eq,
  inArray,
  like,
  materialize,
  not,
  or,
  useLiveQuery,
} from "@tanstack/react-db"

import { conversationsCollection } from "@/collections/conversations"
import { messagesCollection } from "@/collections/messages"

export function useConversationLatestMessages(conversationIds: string[]) {
  const { data, ...query } = useLiveQuery({
    query: (q) =>
      q
        .from({ conversation: conversationsCollection })
        .where(({ conversation }) => inArray(conversation.id, conversationIds))
        .select(({ conversation }) => ({
          message: materialize(
            q
              .from({ message: messagesCollection })
              .where(({ message }) =>
                eq(message.conversationId, conversation.id)
              )
              .where(({ message }) =>
                or(
                  not(eq(message.state, "missing")),
                  like(message.id, "latest-%")
                )
              )
              .orderBy(({ message }) => message.createTime, "desc")
              .orderBy(({ message }) => message.id, "desc")
              .findOne()
          ),
        })),
  })

  return {
    ...query,
    data: data.flatMap(({ message }) => (message ? [message] : [])),
  }
}
