import { KratosError } from "@/lib/api/errors"
import {
  ConversationPreviewSchema,
  toConversationPreview,
} from "@/services/schemas"
import type { ConversationPreview } from "@/types/conversation-invite"

const PreviewConversationResponseSchema =
  ConversationPreviewSchema.transform(toConversationPreview)

export async function previewConversation(
  conversationId: string,
  code: string
): Promise<ConversationPreview> {
  const params = new URLSearchParams({ code })
  const response = await fetch(
    `/api/conversations/${encodeURIComponent(conversationId)}/preview?${params.toString()}`,
    { cache: "no-store" }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return PreviewConversationResponseSchema.parse(data)
}
