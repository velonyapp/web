import * as z from "zod"

import { MessageSchema, toMessage } from "@/services/schemas"
import { messagesMock } from "@/services/mock"
import type { Message } from "@/types/message"
import { messageName } from "@/lib/api/resource-names"

type Cursor = {
  time: string
  id: string
}

type Options = {
  pageSize?: number
  pageToken?: string
}

const ListMessagesResponseSchema = z.object({
  messages: z.array(MessageSchema.transform(toMessage)),
  nextPageToken: z.string(),
})

export async function listMessages(
  conversationId: string,
  options: Options = {}
): Promise<{ messages: Message[]; nextPageToken: string }> {
  const response = await fetchMock(conversationId, options)
  const data: unknown = await response.json()
  return ListMessagesResponseSchema.parse(data)
}

async function fetchMock(
  conversationId: string,
  { pageSize = 25, pageToken = "" }: Options = {}
): Promise<Response> {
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
      throw new Error("Invalid message page token")
    }
  }

  const rows = [...messagesMock.values()]
    .filter(
      (message) =>
        messageName.match(message.name).conversation.toString() ===
        conversationId
    )
    .map((data) => ({ data, message: toMessage(MessageSchema.parse(data)) }))
    .filter(
      ({ message }) =>
        !cursor ||
        message.createTime.getTime() < new Date(cursor.time).getTime() ||
        (message.createTime.getTime() === new Date(cursor.time).getTime() &&
          message.id < cursor.id)
    )
    .sort(
      ({ message: a }, { message: b }) =>
        b.createTime.getTime() - a.createTime.getTime() ||
        b.id.localeCompare(a.id)
    )
    .slice(0, pageSize + 1)

  const messages = rows.slice(0, pageSize)

  let nextPageToken = ""

  if (rows.length > pageSize) {
    const last = messages[messages.length - 1].message

    const nextCursor: Cursor = {
      time: last.createTime.toISOString(),
      id: last.id,
    }

    nextPageToken = btoa(JSON.stringify(nextCursor))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "")
  }

  return Response.json({
    messages: messages.map(({ data }) => data),
    nextPageToken,
  })
}
