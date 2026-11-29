import * as z from "zod"

import type { Conversation } from "@/types/conversation"
import type { Message } from "@/types/message"
import type { User } from "@/types/user"
import {
  conversationName,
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
