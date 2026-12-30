export type ConversationAgent = {
  id: string
  conversationId: string
  agentId: string
  state: "pending" | "missing" | "ready"
  createTime: Date
}
