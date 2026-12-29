export type UserAgent = {
  id: string
  userId: string
  agentId: string
  state: "pending" | "missing" | "ready"
  createTime: Date
  updateTime: Date
}
