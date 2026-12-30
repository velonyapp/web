"use client"

import * as React from "react"
import Link from "next/link"
import { Bot, Check, Plus, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldError } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  AgentAvatar,
  AgentAvatarSkeleton,
} from "@/features/agents/components/agent-avatar"
import { useAgents } from "@/features/agents/hooks/use-agents"
import { useSyncAgents } from "@/features/agents/hooks/use-sync-agents"
import { useSyncUserAgentList } from "@/features/agents/hooks/use-sync-user-agent-list"
import { useUserAgentList } from "@/features/agents/hooks/use-user-agent-list"
import { useAddConversationAgent } from "@/features/conversations/hooks/use-add-conversation-agent"
import { useConversationAgent } from "@/features/conversations/hooks/use-conversation-agent"
import { useSyncConversationAgents } from "@/features/conversations/hooks/use-sync-conversation-agents"
import { KratosError } from "@/lib/api/errors"
import type { Agent } from "@/types/agent"

type ConversationAddAgentDialogProps = {
  conversationId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ConversationAddAgentDialog({
  conversationId,
  open,
  onOpenChange,
}: ConversationAddAgentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 sm:max-w-lg *:min-w-0">
        <DialogHeader>
          <DialogTitle>Add agents</DialogTitle>
          <DialogDescription>
            Choose agents from your library to add to this conversation.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <ConversationAddAgentDialogBody conversationId={conversationId} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ConversationAddAgentDialogBody({
  conversationId,
}: {
  conversationId: string
}) {
  const [search, setSearch] = React.useState("")
  const [pendingAgentId, setPendingAgentId] = React.useState<string | null>(
    null
  )
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  const { data: userAgents } = useUserAgentList()
  const userAgentsSync = useSyncUserAgentList()

  const agentIds = React.useMemo(
    () => userAgents.map(({ agentId }) => agentId),
    [userAgents]
  )
  useSyncAgents(agentIds)
  const conversationAgentsSync = useSyncConversationAgents(
    conversationId,
    agentIds
  )
  const { data: agents } = useAgents(agentIds)

  const addConversationAgent = useAddConversationAgent(conversationId)

  const agentsById = React.useMemo(() => {
    const map = new Map<string, Agent>()
    for (const agent of agents) {
      map.set(agent.id, agent)
    }
    return map
  }, [agents])

  const normalizedSearch = search.trim().toLowerCase()

  const rows = React.useMemo(() => {
    return userAgents
      .map((userAgent) => ({
        userAgent,
        agent: agentsById.get(userAgent.agentId),
      }))
      .filter(({ agent }) => {
        if (agent?.state === "missing") return false
        if (!normalizedSearch) return true
        if (!agent || agent.state !== "ready") return false
        return (
          agent.alias.toLowerCase().includes(normalizedSearch) ||
          agent.description.toLowerCase().includes(normalizedSearch)
        )
      })
  }, [userAgents, agentsById, normalizedSearch])

  async function handleAdd(agentId: string) {
    if (pendingAgentId !== null) return
    setErrorMessage(null)
    setPendingAgentId(agentId)

    try {
      await addConversationAgent.mutateAsync(agentId)
    } catch (error) {
      if (
        !(
          error instanceof KratosError &&
          error.reason === "CONVERSATION_AGENT_ALREADY_EXISTS"
        )
      ) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to add agent. Please try again."
        )
      }
    } finally {
      setPendingAgentId(null)
    }
  }

  return (
    <div className="min-w-0 space-y-3">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Search className="size-4 text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search your agents..."
          aria-label="Search your agents"
        />
      </InputGroup>

      {errorMessage && <FieldError role="alert">{errorMessage}</FieldError>}

      {conversationAgentsSync.isError && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FieldError role="alert">
            {conversationAgentsSync.error instanceof Error
              ? conversationAgentsSync.error.message
              : "Failed to check conversation agents."}
          </FieldError>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={() => void conversationAgentsSync.refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      <div className="max-h-[45vh] min-w-0 overflow-x-hidden overflow-y-auto rounded-lg border bg-card">
        {userAgentsSync.isPending && userAgents.length === 0 ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 3 }, (_, index) => (
              <AddAgentRowSkeleton key={index} />
            ))}
          </div>
        ) : userAgentsSync.isError && userAgents.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-4">
            <FieldError role="alert">
              {userAgentsSync.error instanceof Error
                ? userAgentsSync.error.message
                : "Failed to load your agents."}
            </FieldError>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="cursor-pointer"
              onClick={() => void userAgentsSync.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
            <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
              <Bot className="size-4" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {normalizedSearch
                  ? "No matching agents"
                  : "No agents in your library"}
              </p>
              <p className="text-xs text-muted-foreground">
                {normalizedSearch
                  ? "Try a different search term."
                  : "Create or save an agent first to add it here."}
              </p>
            </div>
            {!normalizedSearch && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-1 cursor-pointer"
                nativeButton={false}
                render={<Link href="/a/new" />}
              >
                <Plus />
                Create agent
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="divide-y divide-border">
              {rows.map(({ userAgent, agent }) => {
                if (!agent || agent.state === "pending") {
                  return <AddAgentRowSkeleton key={userAgent.id} />
                }

                return (
                  <AddAgentRow
                    key={userAgent.id}
                    conversationId={conversationId}
                    agent={agent}
                    isAdding={pendingAgentId === agent.id}
                    disabled={pendingAgentId !== null}
                    membershipError={conversationAgentsSync.isError}
                    onAdd={() => void handleAdd(agent.id)}
                  />
                )
              })}
            </div>

            {userAgentsSync.hasNextPage && (
              <div className="border-t p-2 text-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="cursor-pointer"
                  disabled={userAgentsSync.isFetchingNextPage}
                  onClick={() => void userAgentsSync.fetchNextPage()}
                >
                  {userAgentsSync.isFetchingNextPage ? <Spinner /> : null}
                  Load more
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function AddAgentRow({
  conversationId,
  agent,
  isAdding,
  disabled,
  membershipError,
  onAdd,
}: {
  conversationId: string
  agent: Agent
  isAdding: boolean
  disabled: boolean
  membershipError: boolean
  onAdd: () => void
}) {
  const { data: conversationAgent } = useConversationAgent(
    conversationId,
    agent.id
  )

  const membershipState: "pending" | "error" | "added" | "available" =
    !conversationAgent
      ? membershipError
        ? "error"
        : "pending"
      : conversationAgent.state === "pending"
        ? "pending"
        : conversationAgent.state === "ready"
          ? "added"
          : "available"

  const isAdded = membershipState === "added"

  return (
    <div className="flex min-w-0 items-center gap-3 px-3.5 py-3">
      <AgentAvatar agent={agent} size="md" />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate text-sm font-medium">{agent.alias}</p>
        <p className="truncate text-xs text-muted-foreground">
          {agent.description.trim() || "No description"}
        </p>
      </div>
      {membershipState === "pending" ? (
        <Skeleton className="h-6 w-20 shrink-0 rounded-md" />
      ) : (
        <Button
          type="button"
          size="sm"
          variant={isAdded ? "secondary" : "default"}
          disabled={isAdded || membershipState === "error" || disabled}
          className="w-20 shrink-0 cursor-pointer"
          onClick={onAdd}
        >
          {isAdding ? (
            <Spinner />
          ) : isAdded ? (
            <>
              <Check />
              Added
            </>
          ) : (
            <>
              <Plus />
              Add
            </>
          )}
        </Button>
      )}
    </div>
  )
}

function AddAgentRowSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex min-w-0 items-center gap-3 px-3.5 py-3"
    >
      <AgentAvatarSkeleton size="md" />
      <div className="min-w-0 flex-1 space-y-1">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-3/4" />
      </div>
      <Skeleton className="h-6 w-20 rounded-md" />
    </div>
  )
}
