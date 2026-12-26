import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import {
  ConversationInviteSchema,
  toConversationInvite,
} from "@/services/schemas"
import type { ConversationInvite } from "@/types/conversation-invite"

const CreateConversationInviteResponseSchema =
  ConversationInviteSchema.transform(toConversationInvite)

export type CreateConversationInviteInput = {
  maxUseCount?: number
  ttlSeconds?: number
}

export async function createConversationInvite(
  conversationId: string,
  input: CreateConversationInviteInput = {}
): Promise<ConversationInvite> {
  const body: { maxUseCount?: number; ttl?: string } = {}
  if (input.maxUseCount !== undefined) {
    body.maxUseCount = input.maxUseCount
  }
  if (input.ttlSeconds !== undefined) {
    body.ttl = `${input.ttlSeconds}s`
  }

  const response = await apiFetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/invites`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return CreateConversationInviteResponseSchema.parse(data)
}
