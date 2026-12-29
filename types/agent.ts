export type AgentPromptVisibility = "PRIVATE" | "PUBLIC"

export type Agent = {
  id: string
  userId: string
  state: "pending" | "missing" | "ready"
  alias: string
  description: string
  internalSystemPrompt: string | null
  internalSystemPromptVisibility: AgentPromptVisibility
  externalSystemPrompt: string | null
  externalSystemPromptVisibility: AgentPromptVisibility
  avatarUrl: string | null
  createTime: Date
  updateTime: Date
}
