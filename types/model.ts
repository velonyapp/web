export type ModelProvider =
  | "OPENAI_COMPATIBLE"
  | "OPENAI_RESPONSES"
  | "ANTHROPIC"
  | "GEMINI"

export type Model = {
  id: string
  userId: string
  state: "pending" | "missing" | "ready"
  displayName: string
  description: string
  provider: ModelProvider
  baseUrl: string
  baseModel: string
  apiKeySet: boolean
  avatarUrl: string | null
  createTime: Date
  updateTime: Date
}
