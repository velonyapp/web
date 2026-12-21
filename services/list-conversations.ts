import * as z from "zod"

import {
  ConversationSchema,
  MessageSchema,
  toConversation,
  toMessage,
} from "@/services/schemas"
import { conversationsMock, messagesMock } from "@/services/mock"
import type { Conversation } from "@/types/conversation"

type Cursor = {
  time: string
  id: string
}

type Options = {
  pageSize?: number
  pageToken?: string
}

const ListConversationsResponseSchema = z.object({
  conversations: z.array(ConversationSchema.transform(toConversation)),
  nextPageToken: z.string(),
})

export async function listConversations(options: Options = {}): Promise<{
  conversations: Conversation[]
  nextPageToken: string
}> {
  const response = await fetchMock(options)
  const data: unknown = await response.json()
  return ListConversationsResponseSchema.parse(data)
}

async function fetchMock({
  pageSize = 20,
  pageToken = "",
}: Options = {}): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  let cursor: Cursor | undefined

  if (pageToken) {
    try {
      cursor = JSON.parse(atob(pageToken.replace(/-/g, "+").replace(/_/g, "/")))

      if (
        typeof cursor?.time !== "string" ||
        typeof cursor?.id !== "string" ||
        Number.isNaN(Date.parse(cursor.time))
      ) {
        throw new Error("Invalid cursor")
      }
    } catch {
      throw new Error("Invalid conversation page token")
    }
  }

  const lastMessageCreateTimes = new Map<string, Date>()

  for (const sample of messagesMock.values()) {
    const message = toMessage(MessageSchema.parse(sample))
    const createTime = lastMessageCreateTimes.get(message.conversationId)
    if (createTime === undefined || message.createTime > createTime) {
      lastMessageCreateTimes.set(message.conversationId, message.createTime)
    }
  }

  const rows = [...conversationsMock.values()]
    .map((data) => ({
      data,
      conversation: toConversation(ConversationSchema.parse(data)),
    }))
    .filter(({ conversation }) => {
      const createTime =
        lastMessageCreateTimes.get(conversation.id) ?? conversation.createTime

      return (
        !cursor ||
        createTime.getTime() < new Date(cursor.time).getTime() ||
        (createTime.getTime() === new Date(cursor.time).getTime() &&
          conversation.id < cursor.id)
      )
    })
    .sort(
      ({ conversation: a }, { conversation: b }) =>
        (lastMessageCreateTimes.get(b.id) ?? b.createTime).getTime() -
          (lastMessageCreateTimes.get(a.id) ?? a.createTime).getTime() ||
        b.id.localeCompare(a.id)
    )
    .slice(0, pageSize + 1)

  const conversations = rows.slice(0, pageSize)

  let nextPageToken = ""

  if (rows.length > pageSize) {
    const last = conversations[conversations.length - 1].conversation

    const nextCursor: Cursor = {
      time: (
        lastMessageCreateTimes.get(last.id) ?? last.createTime
      ).toISOString(),
      id: last.id,
    }

    nextPageToken = btoa(JSON.stringify(nextCursor))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "")
  }

  return Response.json({
    conversations: conversations.map(({ data }) => data),
    nextPageToken,
  })
}
