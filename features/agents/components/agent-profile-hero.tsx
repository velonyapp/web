"use client"

import * as React from "react"

import { Skeleton } from "@/components/ui/skeleton"
import {
  AgentAvatar,
  AgentAvatarSkeleton,
} from "@/features/agents/components/agent-avatar"
import type { Agent } from "@/types/agent"

type AgentProfileHeroProps = {
  agent: Agent
  subtitle: string | null
}

export function AgentProfileHero({ agent, subtitle }: AgentProfileHeroProps) {
  const trimmedDescription = agent.description.trim()

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <AgentAvatar agent={agent} size="3xl" />

      <div className="w-full max-w-md space-y-1">
        <h1 className="text-xl leading-snug font-semibold tracking-tight wrap-anywhere">
          {agent.alias}
        </h1>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>

      {trimmedDescription && (
        <p className="w-full max-w-md text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted-foreground">
          {agent.description}
        </p>
      )}
    </div>
  )
}

export function AgentProfileHeroSkeleton() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <AgentAvatarSkeleton size="3xl" />

      <div className="flex w-full max-w-md flex-col items-center space-y-1">
        <div className="flex h-[1lh] items-center justify-center text-xl leading-snug">
          <Skeleton className="h-5 w-44" />
        </div>
        <div className="flex h-[1lh] items-center justify-center text-xs">
          <Skeleton className="h-3 w-28" />
        </div>
      </div>

      <div className="flex w-full max-w-md flex-col items-center text-sm leading-relaxed">
        <div className="flex h-[1lh] w-full items-center justify-center">
          <Skeleton className="h-3.5 w-3/4" />
        </div>
      </div>
    </div>
  )
}
