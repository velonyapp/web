import * as z from "zod"

import type { Conversation } from "@/types/conversation"
import type { ConversationUser } from "@/types/conversation-user"
import type { Message } from "@/types/message"
import type { User } from "@/types/user"
import {
  conversationName,
  conversationUserName,
  messageName,
  userName,
} from "@/lib/api/resource-names"

export const ConversationSchema = z.object({
  name: z.string(),
  title: z.string(),
  description: z.string(),
  avatarUrl: z.string().optional(),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
})

export const ConversationUserSchema = z.object({
  name: z.string(),
  user: z.string(),
  role: z.enum(["OWNER", "ADMIN", "MEMBER"]),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
})

export const MessageSchema = z.object({
  name: z.string(),
  user: z.string().optional(),
  content: z.string(),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
})

export function toConversation(
  conversation: z.output<typeof ConversationSchema>
): Conversation {
  return {
    id: conversationName.match(conversation.name).conversation.toString(),
    title: conversation.title,
    description: conversation.description,
    avatarUrl: conversation.avatarUrl ?? null,
    state: "ready",
    createTime: conversation.createTime,
    updateTime: conversation.updateTime,
  }
}

export function toConversationUser(
  conversationUser: z.output<typeof ConversationUserSchema>
): ConversationUser {
  const name = conversationUserName.match(conversationUser.name)
  const roles = {
    OWNER: "owner",
    ADMIN: "admin",
    MEMBER: "member",
  } as const

  return {
    id: name.conversation_user.toString(),
    conversationId: name.conversation.toString(),
    userId: userName.match(conversationUser.user).user.toString(),
    role: roles[conversationUser.role],
    state: "ready",
    createTime: conversationUser.createTime,
    updateTime: conversationUser.updateTime,
  }
}

export function toMessage(message: z.output<typeof MessageSchema>): Message {
  const name = messageName.match(message.name)

  return {
    id: name.message.toString(),
    conversationId: name.conversation.toString(),
    userId:
      message.user === undefined
        ? null
        : userName.match(message.user).user.toString(),
    content: message.content,
    state: "ready",
    createTime: message.createTime,
    updateTime: message.updateTime,
  }
}

export const UserSchema = z.object({
  name: z.string(),
  username: z.string(),
  email: z.string().optional(),
  avatarUrl: z.string().optional(),
  createTime: z.coerce.date(),
})

export function toUser(user: z.output<typeof UserSchema>): User {
  return {
    id: userName.match(user.name).user.toString(),
    state: "ready",
    username: user.username,
    email: user.email ?? null,
    avatarUrl: user.avatarUrl ?? null,
    createTime: user.createTime,
  }
}

export const KratosErrorSchema = z.object({
  code: z.number().optional(),
  reason: z.string().optional(),
  message: z.string().optional(),
  metadata: z.record(z.string(), z.string()).optional(),
})

export type KratosErrorResponse = z.output<typeof KratosErrorSchema>

export class KratosError extends Error {
  readonly code: number
  readonly reason?: string
  readonly metadata: Record<string, string>

  constructor(status: number, body?: KratosErrorResponse) {
    super(body?.message || "Something went wrong. Please try again.")
    this.name = "KratosError"
    this.code = body?.code ?? status
    this.reason = body?.reason
    this.metadata = body?.metadata ?? {}
  }
}

let refreshPromise: Promise<void> | null = null

function refreshSession(): Promise<void> {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    })

    if (!response.ok) {
      const json = await response.json().catch(() => undefined)
      const parsed = KratosErrorSchema.safeParse(json)
      const error = new KratosError(
        response.status,
        parsed.success ? parsed.data : undefined
      )

      if (
        response.status === 401 &&
        typeof window !== "undefined" &&
        window.location.pathname !== "/onboarding/signin"
      ) {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/onboarding/signin")
      }

      throw error
    }
  })().finally(() => {
    refreshPromise = null
  })

  return refreshPromise
}

export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const requestInit: RequestInit = {
    credentials: "same-origin",
    cache: "no-store",
    ...init,
  }

  const response = await fetch(input, requestInit)

  if (response.status === 401) {
    const json = await response
      .clone()
      .json()
      .catch(() => undefined)
    const parsed = KratosErrorSchema.safeParse(json)

    if (parsed.success && parsed.data.reason === "JWT_TOKEN_EXPIRED") {
      await refreshSession()
      return fetch(input, requestInit)
    }
  }

  return response
}
