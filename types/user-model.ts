export type UserModel = {
  id: string
  userId: string
  modelId: string
  state: "pending" | "missing" | "ready"
  createTime: Date
  updateTime: Date
}
