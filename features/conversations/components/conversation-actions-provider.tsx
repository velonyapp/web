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
import { Input } from "@/components/ui/input"
import { ConversationAddAgentDialog } from "@/features/conversations/components/conversation-add-agent-dialog"
import { ConversationInvitesDialog } from "@/features/conversations/components/conversation-invites-dialog"
import { useConversation } from "@/features/conversations/hooks/use-conversation"
import { useConversationMe } from "@/features/conversations/hooks/use-conversation-me"
import { useDeleteConversation } from "@/features/conversations/hooks/use-delete-conversation"
import { useDemoteConversationUser } from "@/features/conversations/hooks/use-demote-conversation-user"
import { useElectConversationUser } from "@/features/conversations/hooks/use-elect-conversation-user"
import { useKickConversationUser } from "@/features/conversations/hooks/use-kick-conversation-user"
import { useLeaveConversation } from "@/features/conversations/hooks/use-leave-conversation"
import { usePromoteConversationUser } from "@/features/conversations/hooks/use-promote-conversation-user"
import { useRemoveConversationAgent } from "@/features/conversations/hooks/use-remove-conversation-agent"
import { useUpdateConversation } from "@/features/conversations/hooks/use-update-conversation"
import type { Agent } from "@/types/agent"
import type { Conversation } from "@/types/conversation"
import type { ConversationAgent } from "@/types/conversation-agent"
import type { ConversationUser } from "@/types/conversation-user"
import type { User } from "@/types/user"

type MemberActionTarget = {
  conversationUser: ConversationUser
  user: User
}

type AgentActionTarget = {
  conversationAgent: ConversationAgent
  agent: Agent
}

type ConversationActionsContextValue = {
  conversationId: string
  conversation: Conversation | undefined
  conversationMe: ConversationUser | undefined
  canAct: boolean
  canUpdate: boolean
  canManageInvites: boolean
  canManageAgents: boolean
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
  addAgentOpen: boolean
  openAddAgent: () => void
  closeAddAgent: () => void
  setAddAgentOpen: (open: boolean) => void
  requestRemoveAgent: (
    conversationAgent: ConversationAgent,
    agent: Agent
  ) => void
  canManageMember: (member: ConversationUser) => boolean
  canElectMember: (member: ConversationUser) => boolean
  requestElectMember: (member: ConversationUser, user: User) => void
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
  const [addAgentOpen, setAddAgentOpen] = React.useState(false)
  const [removeAgentDialogOpen, setRemoveAgentDialogOpen] =
    React.useState(false)
  const [removeAgentTarget, setRemoveAgentTarget] =
    React.useState<AgentActionTarget | null>(null)
  const [promoteDialogOpen, setPromoteDialogOpen] = React.useState(false)
  const [promoteTarget, setPromoteTarget] =
    React.useState<MemberActionTarget | null>(null)
  const [electDialogOpen, setElectDialogOpen] = React.useState(false)
  const [electTarget, setElectTarget] =
    React.useState<MemberActionTarget | null>(null)
  const [electConfirmation, setElectConfirmation] = React.useState("")
  const [kickDialogOpen, setKickDialogOpen] = React.useState(false)
  const [kickTarget, setKickTarget] = React.useState<MemberActionTarget | null>(
    null
  )
  const [leaveDialogOpen, setLeaveDialogOpen] = React.useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [deleteConfirmation, setDeleteConfirmation] = React.useState("")

  const { data: conversation } = useConversation(conversationId)
  const { data: conversationMe } = useConversationMe(conversationId)

  const { mutate: updateConversation } = useUpdateConversation()
  const { mutate: leaveConversation } = useLeaveConversation()
  const { mutate: deleteConversation } = useDeleteConversation()
  const { mutate: electConversationUser } = useElectConversationUser()
  const { mutate: promoteConversationUser } = usePromoteConversationUser()
  const { mutate: demoteConversationUser } = useDemoteConversationUser()
  const { mutate: kickConversationUser } = useKickConversationUser()
  const { mutate: removeConversationAgent } = useRemoveConversationAgent()

  const canAct = conversation?.state === "ready"
  const isOwner =
    conversationMe?.state === "ready" && conversationMe.role === "owner"
  const isAdminOrOwner =
    conversationMe?.state === "ready" &&
    (conversationMe.role === "owner" || conversationMe.role === "admin")

  const canUpdate = canAct && isAdminOrOwner
  const canManageInvites = canAct && isAdminOrOwner
  const canManageAgents = canAct && isAdminOrOwner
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

  const canElectMember = React.useCallback(
    (member: ConversationUser) =>
      conversationMe?.state === "ready" &&
      member.state === "ready" &&
      conversationMe.role === "owner" &&
      conversationMe.id !== member.id &&
      conversationMe.userId !== member.userId,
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
      canManageAgents,
      canLeave,
      canDelete,
      requestLeave: () => {
        if (canLeave) setLeaveDialogOpen(true)
      },
      requestDelete: () => {
        if (canDelete) {
          setDeleteConfirmation("")
          setDeleteDialogOpen(true)
        }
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
      addAgentOpen: canManageAgents && addAgentOpen,
      openAddAgent: () => {
        if (canManageAgents) setAddAgentOpen(true)
      },
      closeAddAgent: () => {
        setAddAgentOpen(false)
      },
      setAddAgentOpen: (open: boolean) => {
        if (!open) {
          setAddAgentOpen(false)
        } else if (canManageAgents) {
          setAddAgentOpen(true)
        }
      },
      requestRemoveAgent: (
        conversationAgent: ConversationAgent,
        agent: Agent
      ) => {
        if (canManageAgents) {
          setRemoveAgentTarget({ conversationAgent, agent })
          setRemoveAgentDialogOpen(true)
        }
      },
      canManageMember,
      canElectMember,
      requestElectMember: (member: ConversationUser, user: User) => {
        if (canElectMember(member)) {
          setElectTarget({ conversationUser: member, user })
          setElectConfirmation("")
          setElectDialogOpen(true)
        }
      },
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
      canManageAgents,
      canLeave,
      canDelete,
      isEditingTitle,
      isEditingDescription,
      invitesOpen,
      addAgentOpen,
      canManageMember,
      canElectMember,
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

  const canConfirmElect = Boolean(
    electTarget?.user.username &&
      electConfirmation === electTarget.user.username
  )

  const canConfirmDelete = Boolean(
    conversation?.title && deleteConfirmation === conversation.title
  )

  function handleConfirmElect() {
    if (!electTarget || !conversationMe || !canConfirmElect) return
    const target = electTarget.conversationUser
    setElectDialogOpen(false)
    setElectConfirmation("")
    if (!canElectMember(target)) return
    electConversationUser({ actor: conversationMe, target })
  }

  function handleConfirmKick() {
    if (!kickTarget) return
    const target = kickTarget.conversationUser
    setKickDialogOpen(false)
    if (!canManageMember(target)) return
    kickConversationUser(target)
  }

  function handleConfirmRemoveAgent() {
    if (!removeAgentTarget) return
    const target = removeAgentTarget.conversationAgent
    setRemoveAgentDialogOpen(false)
    if (!canManageAgents) return
    removeConversationAgent(target)
  }

  function handleConfirmLeave() {
    setLeaveDialogOpen(false)
    if (!canLeave) return
    leaveConversation(conversationId)
  }

  function handleConfirmDelete() {
    if (!canConfirmDelete) return
    setDeleteDialogOpen(false)
    setDeleteConfirmation("")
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

      {canManageAgents && (
        <ConversationAddAgentDialog
          conversationId={conversationId}
          open={addAgentOpen}
          onOpenChange={setAddAgentOpen}
        />
      )}

      <AlertDialog
        open={removeAgentDialogOpen}
        onOpenChange={setRemoveAgentDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove {removeAgentTarget?.agent.alias}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This agent will be removed from the conversation. You can add it
              again at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="cursor-pointer"
              onClick={handleConfirmRemoveAgent}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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

      <AlertDialog
        open={electDialogOpen}
        onOpenChange={(open) => {
          setElectDialogOpen(open)
          if (!open) setElectConfirmation("")
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Transfer ownership to {electTarget?.user.username}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              They will gain full control of this conversation, and your role
              will change to admin. You won&apos;t be able to undo this unless
              they transfer it back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <label
              htmlFor="elect-confirmation-input"
              className="block text-xs text-muted-foreground"
            >
              Type{" "}
              <span className="font-medium text-foreground select-all">
                {electTarget?.user.username}
              </span>{" "}
              to confirm
            </label>
            <Input
              id="elect-confirmation-input"
              value={electConfirmation}
              onChange={(event) => setElectConfirmation(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && canConfirmElect) {
                  event.preventDefault()
                  handleConfirmElect()
                }
              }}
              placeholder={electTarget?.user.username}
              autoComplete="off"
              autoFocus
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={!canConfirmElect}
              className="cursor-pointer"
              onClick={handleConfirmElect}
            >
              Transfer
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

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open)
          if (!open) setDeleteConfirmation("")
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {conversation?.title}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              All messages, members, and invite links will be permanently
              removed for everyone. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <label
              htmlFor="delete-confirmation-input"
              className="block text-xs text-muted-foreground"
            >
              Type{" "}
              <span className="font-medium text-foreground select-all">
                {conversation?.title}
              </span>{" "}
              to confirm
            </label>
            <Input
              id="delete-confirmation-input"
              value={deleteConfirmation}
              onChange={(event) => setDeleteConfirmation(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && canConfirmDelete) {
                  event.preventDefault()
                  handleConfirmDelete()
                }
              }}
              placeholder={conversation?.title}
              autoComplete="off"
              autoFocus
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={!canConfirmDelete}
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
