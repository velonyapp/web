export type Conversation = {
  id: string
  state: "pending" | "missing" | "ready"
  title: string
  description: string
  avatarUrl: string | null
  createTime: Date
  updateTime: Date
}
