import { toConversation } from "@/features/conversations/api/mappers"
import { sampleConversations } from "@/features/conversations/samples/conversations"
import type { Conversation } from "@/features/conversations/types/conversation"

export async function getConversation(
  id: string
): Promise<Conversation> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const conversation = sampleConversations.get(`conversations/${id}`)

  if (!conversation) {
    return {
      id,
      state: "missing",
      title: "",
      description: "",
      avatarUrl: null,
      createTime: new Date(0),
      updateTime: new Date(0),
    }
  }

  return toConversation(conversation)
}
