import * as z from "zod"

import type { Authentication, OAuthProvider } from "@/types/authentication"
import type { Conversation } from "@/types/conversation"
import type {
  ConversationInvite,
  ConversationPreview,
} from "@/types/conversation-invite"
import type { ConversationUser } from "@/types/conversation-user"
import type { Message } from "@/types/message"
import type { Session } from "@/types/session"
import type { User } from "@/types/user"
import {
  authenticationName,
  conversationInviteName,
  conversationName,
  conversationUserName,
  messageName,
  sessionName,
  userName,
} from "@/lib/api/resource-names"

export const ConversationSchema = z.object({
  name: z.string(),
  title: z.string(),
  description: z.string().default(""),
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

export const ConversationInviteSchema = z.object({
  name: z.string(),
  user: z.string().nullish(),
  code: z.string(),
  useCount: z.number().int().default(0),
  maxUseCount: z.number().int().nullish(),
  expireTime: z.string().min(1).pipe(z.coerce.date()).nullish(),
  active: z.boolean().default(false),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
})

export const ConversationPreviewSchema = z.object({
  title: z.string(),
  description: z.string().default(""),
  userCount: z.number().int().default(0),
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

export function toConversationInvite(
  invite: z.output<typeof ConversationInviteSchema>
): ConversationInvite {
  const name = conversationInviteName.match(invite.name)

  return {
    id: name.conversation_invite.toString(),
    conversationId: name.conversation.toString(),
    userId:
      invite.user == null
        ? null
        : userName.match(invite.user).user.toString(),
    code: invite.code,
    useCount: invite.useCount,
    maxUseCount: invite.maxUseCount ?? null,
    expireTime: invite.expireTime ?? null,
    active: invite.active,
    createTime: invite.createTime,
    updateTime: invite.updateTime,
  }
}

export function toConversationPreview(
  preview: z.output<typeof ConversationPreviewSchema>
): ConversationPreview {
  return {
    title: preview.title,
    description: preview.description,
    userCount: preview.userCount,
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

export const SessionSchema = z.object({
  name: z.string(),
  userAgent: z.string().optional(),
  ipAddress: z.string().optional(),
  createTime: z.coerce.date(),
  lastActiveTime: z.coerce.date(),
  expireTime: z.coerce.date(),
  current: z.boolean().default(false),
})

export function toSession(session: z.output<typeof SessionSchema>): Session {
  return {
    id: sessionName.match(session.name).session.toString(),
    userAgent: session.userAgent ?? null,
    ipAddress: session.ipAddress ?? null,
    createTime: session.createTime,
    lastActiveTime: session.lastActiveTime,
    expireTime: session.expireTime,
    current: session.current,
  }
}

export const AuthenticationSchema = z.object({
  name: z.string(),
  passwordSet: z.boolean().default(false),
  oauthProviders: z.array(z.string()).default([]),
})

const OAUTH_PROVIDER_MAP: Record<string, OAuthProvider> = {
  OAUTH_PROVIDER_GOOGLE: "google",
  OAUTH_PROVIDER_APPLE: "apple",
  OAUTH_PROVIDER_META: "meta",
}

export function toAuthentication(
  authentication: z.output<typeof AuthenticationSchema>
): Authentication {
  return {
    userId: authenticationName.match(authentication.name).user.toString(),
    passwordSet: authentication.passwordSet,
    oauthProviders: authentication.oauthProviders
      .map((provider) => OAUTH_PROVIDER_MAP[provider])
      .filter((provider): provider is OAuthProvider => provider !== undefined),
  }
}
