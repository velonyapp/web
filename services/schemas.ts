import * as z from "zod"

import type { Agent } from "@/types/agent"
import type { Authentication, OAuthProvider } from "@/types/authentication"
import type { Conversation } from "@/types/conversation"
import type {
  ConversationInvite,
  ConversationPreview,
} from "@/types/conversation-invite"
import type { ConversationAgent } from "@/types/conversation-agent"
import type { ConversationUser } from "@/types/conversation-user"
import type { Message } from "@/types/message"
import type { Model } from "@/types/model"
import type { Session } from "@/types/session"
import type { User } from "@/types/user"
import type { UserAgent } from "@/types/user-agent"
import type { UserModel } from "@/types/user-model"
import {
  agentName,
  authenticationName,
  conversationAgentName,
  conversationInviteName,
  conversationName,
  conversationUserName,
  messageName,
  modelName,
  sessionName,
  userAgentName,
  userModelName,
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

export const ConversationAgentSchema = z.object({
  name: z.string(),
  agent: z.string(),
  createTime: z.coerce.date(),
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

export function toConversationAgent(
  conversationAgent: z.output<typeof ConversationAgentSchema>
): ConversationAgent {
  const name = conversationAgentName.match(conversationAgent.name)

  return {
    id: name.conversation_agent.toString(),
    conversationId: name.conversation.toString(),
    agentId: agentName.match(conversationAgent.agent).agent.toString(),
    state: "ready",
    createTime: conversationAgent.createTime,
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

export const ModelProviderSchema = z.enum([
  "OPENAI_COMPATIBLE",
  "OPENAI_RESPONSES",
  "ANTHROPIC",
  "GEMINI",
])

export const ModelSchema = z.object({
  name: z.string(),
  user: z.string(),
  displayName: z.string(),
  description: z.string().default(""),
  provider: ModelProviderSchema,
  baseUrl: z.string(),
  baseModel: z.string(),
  apiKeySet: z.boolean().default(false),
  avatarUrl: z.string().optional(),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
})

export function toModel(model: z.output<typeof ModelSchema>): Model {
  return {
    id: modelName.match(model.name).model.toString(),
    userId: userName.match(model.user).user.toString(),
    state: "ready",
    displayName: model.displayName,
    description: model.description,
    provider: model.provider,
    baseUrl: model.baseUrl,
    baseModel: model.baseModel,
    apiKeySet: model.apiKeySet,
    avatarUrl: model.avatarUrl ?? null,
    createTime: model.createTime,
    updateTime: model.updateTime,
  }
}

export const UserModelSchema = z.object({
  name: z.string(),
  model: z.string(),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
})

export function toUserModel(
  userModel: z.output<typeof UserModelSchema>
): UserModel {
  const matched = userModelName.match(userModel.name)

  return {
    id: matched.user_model.toString(),
    userId: matched.user.toString(),
    modelId: modelName.match(userModel.model).model.toString(),
    state: "ready",
    createTime: userModel.createTime,
    updateTime: userModel.updateTime,
  }
}

export const AgentPromptVisibilitySchema = z.enum(["PRIVATE", "PUBLIC"])

export const AgentSchema = z.object({
  name: z.string(),
  user: z.string(),
  alias: z.string(),
  description: z.string().default(""),
  internalSystemPrompt: z.string().optional(),
  internalSystemPromptVisibility:
    AgentPromptVisibilitySchema.default("PRIVATE"),
  externalSystemPrompt: z.string().optional(),
  externalSystemPromptVisibility:
    AgentPromptVisibilitySchema.default("PRIVATE"),
  avatarUrl: z.string().optional(),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
})

export function toAgent(agent: z.output<typeof AgentSchema>): Agent {
  return {
    id: agentName.match(agent.name).agent.toString(),
    userId: userName.match(agent.user).user.toString(),
    state: "ready",
    alias: agent.alias,
    description: agent.description,
    internalSystemPrompt: agent.internalSystemPrompt ?? null,
    internalSystemPromptVisibility: agent.internalSystemPromptVisibility,
    externalSystemPrompt: agent.externalSystemPrompt ?? null,
    externalSystemPromptVisibility: agent.externalSystemPromptVisibility,
    avatarUrl: agent.avatarUrl ?? null,
    createTime: agent.createTime,
    updateTime: agent.updateTime,
  }
}

export const UserAgentSchema = z.object({
  name: z.string(),
  agent: z.string(),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
})

export function toUserAgent(
  userAgent: z.output<typeof UserAgentSchema>
): UserAgent {
  const matched = userAgentName.match(userAgent.name)

  return {
    id: matched.user_agent.toString(),
    userId: matched.user.toString(),
    agentId: agentName.match(userAgent.agent).agent.toString(),
    state: "ready",
    createTime: userAgent.createTime,
    updateTime: userAgent.updateTime,
  }
}
