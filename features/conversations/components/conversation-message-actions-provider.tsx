"use client"

import * as React from "react"

import { useConversationUser } from "@/features/conversations/hooks/use-conversation-user"
import { useDeleteMessage } from "@/features/conversations/hooks/use-delete-message"
import { useUpdateMessage } from "@/features/conversations/hooks/use-update-message"
import { useMe } from "@/hooks/use-me"
import type { Message } from "@/types/message"

type ConversationMessageActionsContextValue = {
  message: Message
  isEditing: boolean
  canAct: boolean
  canEdit: boolean
  canDelete: boolean
  copy: () => Promise<boolean>
  startEditing: () => void
  cancelEditing: () => void
  saveEdit: (content: string) => void
  remove: () => void
}

const ConversationMessageActionsContext =
  React.createContext<ConversationMessageActionsContextValue | null>(null)

type ConversationMessageActionsProviderProps = {
  message: Message
  children: React.ReactNode
}

export function ConversationMessageActionsProvider({
  message,
  children,
}: ConversationMessageActionsProviderProps) {
  const [isEditing, setIsEditing] = React.useState(false)
  const { data: me } = useMe()
  const { data: conversationMe } = useConversationUser(
    message.conversationId,
    me.id
  )
  const { mutate: deleteMessage } = useDeleteMessage()
  const { mutate: updateMessage } = useUpdateMessage()

  const canAct = message.state === "ready"
  const isAuthor =
    conversationMe?.state === "ready" &&
    message.userId !== null &&
    message.userId === conversationMe.userId

  const canEdit = canAct && isAuthor
  const canDelete =
    canAct &&
    conversationMe?.state === "ready" &&
    (isAuthor ||
      conversationMe.role === "owner" ||
      conversationMe.role === "admin")

  const value = React.useMemo<ConversationMessageActionsContextValue>(
    () => ({
      message,
      isEditing,
      canAct,
      canEdit,
      canDelete,
      copy: async () => {
        try {
          await navigator.clipboard.writeText(message.content)
          return true
        } catch {
          return false
        }
      },
      startEditing: () => {
        if (canEdit) setIsEditing(true)
      },
      cancelEditing: () => {
        setIsEditing(false)
      },
      saveEdit: (content: string) => {
        setIsEditing(false)
        if (!content.trim() || content === message.content) return
        updateMessage({ message, content })
      },
      remove: () => {
        if (canDelete) deleteMessage(message)
      },
    }),
    [
      message,
      isEditing,
      canAct,
      canEdit,
      canDelete,
      deleteMessage,
      updateMessage,
    ]
  )

  return (
    <ConversationMessageActionsContext.Provider value={value}>
      {children}
    </ConversationMessageActionsContext.Provider>
  )
}

export function useConversationMessageActions() {
  const context = React.useContext(ConversationMessageActionsContext)
  if (!context) {
    throw new Error(
      "useConversationMessageActions must be used within a ConversationMessageActionsProvider"
    )
  }

  return context
}
