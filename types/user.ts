export type UserState =
  "pending" | "missing" | "creating" | "updating" | "deleting" | "ready"

export type User = {
  id: string
  username: string
  email: string | null
  avatarUrl: string | null
  createTime: Date

  state: UserState
}
