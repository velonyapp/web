"use client"

import { eq, inArray, useLiveQuery } from "@tanstack/react-db"
import type { Ref } from "@tanstack/db"

import { messagesCollection } from "@/features/conversations/collections/messages"
import type { Message } from "@/features/conversations/types/message"

export function useMessageList(conversationId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ message: messagesCollection })
        .where(({ message }) => eq(message.conversationId, conversationId))
        .where(({ message }) =>
          inArray(message.state, ["creating", "editing", "deleting", "ready"])
        )
        .select(({ message }) => message as Ref<Message>)
        .orderBy(({ $selected }) => eq($selected.state, "creating"), "asc")
        .orderBy(({ $selected }) => $selected.createTime, "asc")
        .orderBy(({ $selected }) => $selected.id, "asc"),
  })
}
