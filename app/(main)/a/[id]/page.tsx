"use client"

import * as React from "react"

import { AgentProfile } from "@/features/agents/components/agent-profile"

type AgentPageProps = {
  params: Promise<{ id: string }>
}

export default function AgentPage({ params }: AgentPageProps) {
  const { id } = React.use(params)

  return <AgentProfile agentId={id} />
}
