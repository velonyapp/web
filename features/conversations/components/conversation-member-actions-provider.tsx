"use client"

import * as React from "react"

import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import { useMe } from "@/hooks/use-me"
import type { ConversationUser } from "@/types/conversation-user"
import type { User } from "@/types/user"

type ConversationMemberActionsContextValue = {
  conversationUser: ConversationUser
  user: User
  isMe: boolean
  canManage: boolean
  canElect: boolean
  canPromote: boolean
  canDemote: boolean
  canKick: boolean
  requestElect: () => void
  requestPromote: () => void
  demote: () => void
  requestKick: () => void
}

const ConversationMemberActionsContext =
  React.createContext<ConversationMemberActionsContextValue | null>(null)

type ConversationMemberActionsProviderProps = {
  conversationUser: ConversationUser
  user: User
  children: React.ReactNode
}

export function ConversationMemberActionsProvider({
  conversationUser,
  user,
  children,
}: ConversationMemberActionsProviderProps) {
  const { data: me } = useMe()
  const {
    canManageMember,
    canElectMember,
    requestElectMember,
    requestPromoteMember,
    demoteMember,
    requestKickMember,
  } = useConversationActions()

  const isMe = conversationUser.userId === me.id
  const canManage = !isMe && canManageMember(conversationUser)
  const canElect = !isMe && canElectMember(conversationUser)
  const canPromote = canManage && conversationUser.role === "member"
  const canDemote = canManage && conversationUser.role === "admin"
  const canKick = canManage

  const value = React.useMemo<ConversationMemberActionsContextValue>(
    () => ({
      conversationUser,
      user,
      isMe,
      canManage,
      canElect,
      canPromote,
      canDemote,
      canKick,
      requestElect: () => {
        if (canElect) requestElectMember(conversationUser, user)
      },
      requestPromote: () => {
        if (canPromote) requestPromoteMember(conversationUser, user)
      },
      demote: () => {
        if (canDemote) demoteMember(conversationUser)
      },
      requestKick: () => {
        if (canKick) requestKickMember(conversationUser, user)
      },
    }),
    [
      conversationUser,
      user,
      isMe,
      canManage,
      canElect,
      canPromote,
      canDemote,
      canKick,
      requestElectMember,
      requestPromoteMember,
      demoteMember,
      requestKickMember,
    ]
  )

  return (
    <ConversationMemberActionsContext.Provider value={value}>
      {children}
    </ConversationMemberActionsContext.Provider>
  )
}

export function useConversationMemberActions() {
  const context = React.useContext(ConversationMemberActionsContext)
  if (!context) {
    throw new Error(
      "useConversationMemberActions must be used within a ConversationMemberActionsProvider"
    )
  }

  return context
}
