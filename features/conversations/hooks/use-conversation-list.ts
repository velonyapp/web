"use client"

import { coalesce, eq, inArray, max, useLiveQuery } from "@tanstack/react-db"
import type { Ref } from "@tanstack/db"

import { conversationsCollection } from "@/features/conversations/collections/conversations"
import { messagesCollection } from "@/features/conversations/collections/messages"
import type { Conversation } from "@/features/conversations/types/conversation"
import type { Message } from "@/features/conversations/types/message"

export function useConversationList() {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ conversation: conversationsCollection })
        .where(({ conversation }) => eq(conversation.state, "ready"))
        .leftJoin(
          {
            lastMessage: q
              .from({ message: messagesCollection })
              .where(({ message }) =>
                inArray(message.state, [
                  "creating",
                  "editing",
                  "deleting",
                  "ready",
                ])
              )
              .groupBy(({ message }) => message.conversationId)
              .select(({ message }) => ({
                conversationId: message.conversationId,
                createTime: max((message as Ref<Message>).createTime),
              })),
          },
          ({ conversation, lastMessage }) =>
            eq(conversation.id, lastMessage.conversationId)
        )
        .orderBy(
          ({ conversation, lastMessage }) =>
            coalesce(
              lastMessage.createTime,
              (conversation as Ref<Conversation>).createTime
            ),
          "desc"
        )
        .orderBy(({ conversation }) => conversation.id, "desc")
        .select(
          ({ conversation }) => conversation as Ref<Conversation>
        ),
  })
}
