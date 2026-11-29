export type User = {
  id: string
  state: "pending" | "ready" | "missing"
  username: string
  email: string | null
  avatarUrl: string | null
  createTime: Date
}
