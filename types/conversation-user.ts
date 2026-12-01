export type ConversationUser = {
  id: string
  conversationId: string
  userId: string
  role: "owner" | "admin" | "member"
  state: "pending" | "missing" | "ready"
  createTime: Date
  updateTime: Date
}
