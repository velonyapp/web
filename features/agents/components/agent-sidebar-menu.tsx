"use client"

import * as React from "react"
import { AlertCircle, Bot, RotateCw, Search } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/spinner"
import {
  AgentSidebarMenuItem,
  AgentSidebarMenuItemSkeleton,
} from "@/features/agents/components/agent-sidebar-menu-item"
import { NewAgentButton } from "@/features/agents/components/new-agent-button"
import { useAgents } from "@/features/agents/hooks/use-agents"
import { useSyncAgents } from "@/features/agents/hooks/use-sync-agents"
import { useSyncUserAgentList } from "@/features/agents/hooks/use-sync-user-agent-list"
import { useUserAgentList } from "@/features/agents/hooks/use-user-agent-list"
import { useIntersection } from "@/hooks/use-intersection"
import { useListReorderAnimation } from "@/hooks/use-list-reorder-animation"

type AgentSidebarMenuProps = React.ComponentProps<typeof SidebarMenu> & {
  viewportRef: React.RefObject<HTMLDivElement | null>
  search?: string
  onClearSearch?: () => void
}

export function AgentSidebarMenu({
  viewportRef,
  search = "",
  onClearSearch,
  className,
  ref,
  ...props
}: AgentSidebarMenuProps) {
  const { data: userAgents } = useUserAgentList()

  const agentIds = React.useMemo(
    () => userAgents.map(({ agentId }) => agentId),
    [userAgents]
  )

  const { data: agents } = useAgents(agentIds)

  const {
    isPending,
    isError,
    error,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSyncUserAgentList()

  useSyncAgents(agentIds)

  const agentsById = React.useMemo(
    () => new Map(agents.map((agent) => [agent.id, agent])),
    [agents]
  )

  const orderedEntries = React.useMemo(
    () =>
      userAgents.map((userAgent) => ({
        userAgent,
        agent: agentsById.get(userAgent.agentId),
      })),
    [userAgents, agentsById]
  )

  const normalizedSearch = search.trim().toLowerCase()

  const filteredEntries = React.useMemo(() => {
    return orderedEntries.filter(({ agent }) => {
      if (!agent || agent.state === "pending") {
        return !normalizedSearch
      }
      if (agent.state === "missing") {
        return false
      }
      if (normalizedSearch) {
        return (
          agent.alias.toLowerCase().includes(normalizedSearch) ||
          agent.description.toLowerCase().includes(normalizedSearch)
        )
      }
      return true
    })
  }, [orderedEntries, normalizedSearch])

  const lastUserAgentId = userAgents.at(-1)?.id
  const filteredAgentIds = filteredEntries.map(
    ({ userAgent }) => userAgent.agentId
  )

  const listRef = useListReorderAnimation<HTMLUListElement>({
    itemIds: filteredAgentIds,
    viewportRef,
    resetKey: normalizedSearch,
  })

  const setMenuRef = React.useCallback(
    (node: HTMLUListElement | null) => {
      listRef.current = node
      if (typeof ref === "function") {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [listRef, ref]
  )

  const observerRef = useIntersection<HTMLLIElement>({
    viewportRef,
    targetId: lastUserAgentId,
    rootMargin: "0px 0px 750px 0px",
    onIntersectionEnter: () => {
      if (hasNextPage && !isFetching) {
        void fetchNextPage({ cancelRefetch: false })
      }
    },
  })

  if (isPending && userAgents.length === 0) {
    return (
      <SidebarMenu {...props}>
        {Array.from({ length: 25 }, (_, index) => (
          <AgentSidebarMenuItemSkeleton key={index} />
        ))}
      </SidebarMenu>
    )
  }

  if (isError && userAgents.length === 0) {
    return (
      <div
        role="alert"
        className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center"
      >
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <AlertCircle className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">
            Couldn&apos;t load agents
          </p>
          <p className="text-[0.6875rem] text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "Something went wrong. Please try again."}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1 cursor-pointer"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          {isFetching ? <Spinner /> : <RotateCw />}
          Retry
        </Button>
      </div>
    )
  }

  if (userAgents.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <Bot className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">No agents yet</p>
          <p className="text-[0.6875rem] text-muted-foreground">
            Create an agent and it will show up here.
          </p>
        </div>
        <NewAgentButton variant="empty" />
      </div>
    )
  }

  if (normalizedSearch && filteredEntries.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <Search className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">No agents found</p>
          <p className="text-[0.6875rem] text-muted-foreground">
            No agents match &ldquo;{search.trim()}&rdquo;.
          </p>
        </div>
        {onClearSearch && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-1 cursor-pointer"
            onClick={onClearSearch}
          >
            Clear search
          </Button>
        )}
      </div>
    )
  }

  return (
    <SidebarMenu
      ref={setMenuRef}
      className={cn("relative", className)}
      {...props}
    >
      {filteredEntries.map(({ userAgent, agent }, index, items) => {
        const refProp =
          !normalizedSearch && index === items.length - 1
            ? observerRef
            : undefined

        if (!agent || agent.state === "pending") {
          return (
            <AgentSidebarMenuItemSkeleton key={userAgent.id} ref={refProp} />
          )
        }

        return (
          <AgentSidebarMenuItem
            key={userAgent.id}
            ref={refProp}
            agent={agent}
          />
        )
      })}

      {!normalizedSearch && isFetchingNextPage && (
        <SidebarMenuItem className="flex justify-center p-4">
          <Spinner className="size-3 text-muted-foreground" />
        </SidebarMenuItem>
      )}
    </SidebarMenu>
  )
}
