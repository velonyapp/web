"use client"

import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ConversationInvitesDialog } from "@/features/conversations/components/conversation-invites-dialog"
import { useConversation } from "@/features/conversations/hooks/use-conversation"
import { useConversationMe } from "@/features/conversations/hooks/use-conversation-me"
import { useDeleteConversation } from "@/features/conversations/hooks/use-delete-conversation"
import { useDemoteConversationUser } from "@/features/conversations/hooks/use-demote-conversation-user"
import { useKickConversationUser } from "@/features/conversations/hooks/use-kick-conversation-user"
import { useLeaveConversation } from "@/features/conversations/hooks/use-leave-conversation"
import { usePromoteConversationUser } from "@/features/conversations/hooks/use-promote-conversation-user"
import { useUpdateConversation } from "@/features/conversations/hooks/use-update-conversation"
import type { Conversation } from "@/types/conversation"
import type { ConversationUser } from "@/types/conversation-user"
import type { User } from "@/types/user"

type MemberActionTarget = {
  conversationUser: ConversationUser
  user: User
}

type ConversationActionsContextValue = {
  conversationId: string
  conversation: Conversation | undefined
  conversationMe: ConversationUser | undefined
  canAct: boolean
  canUpdate: boolean
  canManageInvites: boolean
  canLeave: boolean
  canDelete: boolean
  requestLeave: () => void
  requestDelete: () => void
  isEditingTitle: boolean
  startEditingTitle: () => void
  cancelEditingTitle: () => void
  saveTitle: (title: string) => void
  isEditingDescription: boolean
  startEditingDescription: () => void
  cancelEditingDescription: () => void
  saveDescription: (description: string) => void
  invitesOpen: boolean
  openInvites: () => void
  closeInvites: () => void
  setInvitesOpen: (open: boolean) => void
  canManageMember: (member: ConversationUser) => boolean
  requestPromoteMember: (member: ConversationUser, user: User) => void
  demoteMember: (member: ConversationUser) => void
  requestKickMember: (member: ConversationUser, user: User) => void
}

const ConversationActionsContext =
  React.createContext<ConversationActionsContextValue | null>(null)

type ConversationActionsProviderProps = {
  conversationId: string
  children: React.ReactNode
}

export function ConversationActionsProvider({
  conversationId,
  children,
}: ConversationActionsProviderProps) {
  const [isEditingTitle, setIsEditingTitle] = React.useState(false)
  const [isEditingDescription, setIsEditingDescription] = React.useState(false)
  const [invitesOpen, setInvitesOpen] = React.useState(false)
  const [promoteDialogOpen, setPromoteDialogOpen] = React.useState(false)
  const [promoteTarget, setPromoteTarget] =
    React.useState<MemberActionTarget | null>(null)
  const [kickDialogOpen, setKickDialogOpen] = React.useState(false)
  const [kickTarget, setKickTarget] = React.useState<MemberActionTarget | null>(
    null
  )
  const [leaveDialogOpen, setLeaveDialogOpen] = React.useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)

  const { data: conversation } = useConversation(conversationId)
  const { data: conversationMe } = useConversationMe(conversationId)

  const { mutate: updateConversation } = useUpdateConversation()
  const { mutate: leaveConversation } = useLeaveConversation()
  const { mutate: deleteConversation } = useDeleteConversation()
  const { mutate: promoteConversationUser } = usePromoteConversationUser()
  const { mutate: demoteConversationUser } = useDemoteConversationUser()
  const { mutate: kickConversationUser } = useKickConversationUser()

  const canAct = conversation?.state === "ready"
  const isOwner =
    conversationMe?.state === "ready" && conversationMe.role === "owner"
  const isAdminOrOwner =
    conversationMe?.state === "ready" &&
    (conversationMe.role === "owner" || conversationMe.role === "admin")

  const canUpdate = canAct && isAdminOrOwner
  const canManageInvites = canAct && isAdminOrOwner
  const canLeave =
    canAct && conversationMe?.state === "ready" && conversationMe.role !== "owner"
  const canDelete = canAct && isOwner

  const canManageMember = React.useCallback(
    (member: ConversationUser) =>
      conversationMe?.state === "ready" &&
      member.state === "ready" &&
      conversationMe.id !== member.id &&
      conversationMe.userId !== member.userId &&
      (conversationMe.role === "owner" ||
        (conversationMe.role === "admin" && member.role !== "owner")),
    [conversationMe]
  )

  const value = React.useMemo<ConversationActionsContextValue>(
    () => ({
      conversationId,
      conversation,
      conversationMe,
      canAct,
      canUpdate,
      canManageInvites,
      canLeave,
      canDelete,
      requestLeave: () => {
        if (canLeave) setLeaveDialogOpen(true)
      },
      requestDelete: () => {
        if (canDelete) setDeleteDialogOpen(true)
      },
      isEditingTitle: canUpdate && isEditingTitle,
      startEditingTitle: () => {
        if (canUpdate) setIsEditingTitle(true)
      },
      cancelEditingTitle: () => {
        setIsEditingTitle(false)
      },
      saveTitle: (title: string) => {
        setIsEditingTitle(false)
        if (!canUpdate || !conversation) return

        const trimmed = title.trim()
        if (!trimmed || trimmed === conversation.title) return

        updateConversation({ conversation, title: trimmed })
      },
      isEditingDescription: canUpdate && isEditingDescription,
      startEditingDescription: () => {
        if (canUpdate) setIsEditingDescription(true)
      },
      cancelEditingDescription: () => {
        setIsEditingDescription(false)
      },
      saveDescription: (description: string) => {
        setIsEditingDescription(false)
        if (!canUpdate || !conversation) return

        const trimmed = description.trim()
        if (trimmed === conversation.description) return

        updateConversation({ conversation, description: trimmed })
      },
      invitesOpen: canManageInvites && invitesOpen,
      openInvites: () => {
        if (canManageInvites) setInvitesOpen(true)
      },
      closeInvites: () => {
        setInvitesOpen(false)
      },
      setInvitesOpen: (open: boolean) => {
        if (!open) {
          setInvitesOpen(false)
        } else if (canManageInvites) {
          setInvitesOpen(true)
        }
      },
      canManageMember,
      requestPromoteMember: (member: ConversationUser, user: User) => {
        if (canManageMember(member) && member.role === "member") {
          setPromoteTarget({ conversationUser: member, user })
          setPromoteDialogOpen(true)
        }
      },
      demoteMember: (member: ConversationUser) => {
        if (canManageMember(member) && member.role === "admin") {
          demoteConversationUser(member)
        }
      },
      requestKickMember: (member: ConversationUser, user: User) => {
        if (canManageMember(member)) {
          setKickTarget({ conversationUser: member, user })
          setKickDialogOpen(true)
        }
      },
    }),
    [
      conversationId,
      conversation,
      conversationMe,
      canAct,
      canUpdate,
      canManageInvites,
      canLeave,
      canDelete,
      isEditingTitle,
      isEditingDescription,
      invitesOpen,
      canManageMember,
      updateConversation,
      demoteConversationUser,
    ]
  )

  function handleConfirmPromote() {
    if (!promoteTarget) return
    const target = promoteTarget.conversationUser
    setPromoteDialogOpen(false)
    if (!canManageMember(target) || target.role !== "member") return
    promoteConversationUser(target)
  }

  function handleConfirmKick() {
    if (!kickTarget) return
    const target = kickTarget.conversationUser
    setKickDialogOpen(false)
    if (!canManageMember(target)) return
    kickConversationUser(target)
  }

  function handleConfirmLeave() {
    setLeaveDialogOpen(false)
    if (!canLeave) return
    leaveConversation(conversationId)
  }

  function handleConfirmDelete() {
    setDeleteDialogOpen(false)
    if (!canDelete) return
    deleteConversation(conversationId)
  }

  return (
    <ConversationActionsContext.Provider value={value}>
      {children}

      {canManageInvites && (
        <ConversationInvitesDialog
          conversationId={conversationId}
          open={invitesOpen}
          onOpenChange={setInvitesOpen}
        />
      )}

      <AlertDialog
        open={promoteDialogOpen}
        onOpenChange={setPromoteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Promote {promoteTarget?.user.username}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              They will become an admin and can edit conversation details,
              manage invite links, delete messages, and manage other members.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="cursor-pointer"
              onClick={handleConfirmPromote}
            >
              Promote
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={kickDialogOpen} onOpenChange={setKickDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Kick {kickTarget?.user.username}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              They will lose access to this conversation and its messages. They
              can still rejoin with an invite link.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="cursor-pointer"
              onClick={handleConfirmKick}
            >
              Kick
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Leave {conversation?.title}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You will lose access to this conversation and its messages. You
              can still rejoin with an invite link.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="cursor-pointer"
              onClick={handleConfirmLeave}
            >
              Leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {conversation?.title}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this conversation and all of its
              messages for everyone. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="cursor-pointer"
              onClick={handleConfirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ConversationActionsContext.Provider>
  )
}

export function useConversationActions() {
  const context = React.useContext(ConversationActionsContext)
  if (!context) {
    throw new Error(
      "useConversationActions must be used within a ConversationActionsProvider"
    )
  }

  return context
}
