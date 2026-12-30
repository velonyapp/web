import { PathTemplate } from "google-gax"

export const conversationName = new PathTemplate("conversations/{conversation}")
export const conversationInviteName = new PathTemplate(
  "conversations/{conversation}/invites/{conversation_invite}"
)
export const conversationUserName = new PathTemplate(
  "conversations/{conversation}/users/{conversation_user}"
)
export const conversationAgentName = new PathTemplate(
  "conversations/{conversation}/agents/{conversation_agent}"
)
export const messageName = new PathTemplate(
  "conversations/{conversation}/messages/{message}"
)
export const userName = new PathTemplate("users/{user}")
export const authenticationName = new PathTemplate(
  "users/{user}/authentication"
)
export const sessionName = new PathTemplate("users/{user}/sessions/{session}")
export const modelName = new PathTemplate("models/{model}")
export const agentName = new PathTemplate("agents/{agent}")
export const userModelName = new PathTemplate(
  "users/{user}/models/{user_model}"
)
export const userAgentName = new PathTemplate(
  "users/{user}/agents/{user_agent}"
)
