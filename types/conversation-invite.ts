export type ConversationInvite = {
  id: string
  conversationId: string
  userId: string | null
  code: string
  useCount: number
  maxUseCount: number | null
  expireTime: Date | null
  active: boolean
  createTime: Date
  updateTime: Date
}

export type ConversationPreview = {
  title: string
  description: string
  userCount: number
}
