"use client"

import * as React from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { RotateCw } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { SidebarOpenTrigger } from "@/features/app/sidebar-open-trigger"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"
import { useUser } from "@/features/conversations/hooks/use-user"
import { DeleteAgentAlertDialog } from "@/features/agents/components/agent-profile-dialogs"
import {
  AgentProfileHero,
  AgentProfileHeroSkeleton,
} from "@/features/agents/components/agent-profile-hero"
import { AgentPromptField } from "@/features/agents/components/agent-prompt-field"
import { useAgent } from "@/features/agents/hooks/use-agent"
import { useCreateAgent } from "@/features/agents/hooks/use-create-agent"
import { useDeleteAgent } from "@/features/agents/hooks/use-delete-agent"
import { useSyncAgent } from "@/features/agents/hooks/use-sync-agent"
import { useUpdateAgent } from "@/features/agents/hooks/use-update-agent"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { useMe } from "@/hooks/use-me"
import { useRedirect } from "@/hooks/use-redirect"
import { KratosError } from "@/lib/api/errors"
import type { Agent } from "@/types/agent"

function hasDisallowedControlChars(value: string, allowNewlines = false) {
  for (const char of value) {
    const code = char.codePointAt(0)!
    if (!allowNewlines && (code === 0x2028 || code === 0x2029)) {
      return true
    }
    const isControl =
      (code >= 0x00 && code <= 0x1f) || (code >= 0x7f && code <= 0x9f)
    if (isControl) {
      if (allowNewlines && (char === "\n" || char === "\r" || char === "\t")) {
        continue
      }
      return true
    }
  }
  return false
}

const agentSystemPromptSchema = z.string().superRefine((value, ctx) => {
  if (Array.from(value).length > 65536) {
    ctx.addIssue({
      code: "custom",
      message: "System prompt must not exceed 65,536 characters.",
    })
    return
  }
  if (hasDisallowedControlChars(value, true)) {
    ctx.addIssue({
      code: "custom",
      message: "System prompt contains invalid characters.",
    })
  }
})

const updateAgentFormSchema = z.object({
  alias: z
    .string()
    .transform((value) => value.trim())
    .superRefine((value, ctx) => {
      if (value.length === 0) {
        ctx.addIssue({ code: "custom", message: "Name is required." })
        return
      }
      if (Array.from(value).length > 100) {
        ctx.addIssue({
          code: "custom",
          message: "Name must not exceed 100 characters.",
        })
        return
      }
      if (hasDisallowedControlChars(value)) {
        ctx.addIssue({
          code: "custom",
          message: "Name contains invalid characters.",
        })
      }
    }),
  description: z
    .string()
    .transform((value) => value.trim())
    .superRefine((value, ctx) => {
      if (Array.from(value).length > 2000) {
        ctx.addIssue({
          code: "custom",
          message: "Description must not exceed 2,000 characters.",
        })
        return
      }
      if (hasDisallowedControlChars(value, true)) {
        ctx.addIssue({
          code: "custom",
          message: "Description contains invalid characters.",
        })
      }
    }),
  internalSystemPrompt: agentSystemPromptSchema,
  internalSystemPromptVisibility: z.enum(["PRIVATE", "PUBLIC"]),
  externalSystemPrompt: agentSystemPromptSchema,
  externalSystemPromptVisibility: z.enum(["PRIVATE", "PUBLIC"]),
})

type UpdateAgentFormValues = z.infer<typeof updateAgentFormSchema>

type AgentProfileProps = {
  agentId: string
}

export function AgentProfile({ agentId }: AgentProfileProps) {
  const { data: me } = useMe()
  const { data: agent } = useAgent(agentId)
  const syncQuery = useSyncAgent(agentId)

  const ownerIds = React.useMemo(
    () =>
      agent?.state === "ready" && agent.userId && agent.userId !== me.id
        ? [agent.userId]
        : [],
    [agent, me.id]
  )
  useSyncUsers(ownerIds)
  const { data: ownerUser } = useUser(ownerIds[0] ?? "")

  useRedirect(agent?.state === "missing", "/a")

  if (agent?.state === "missing") {
    return null
  }

  if (syncQuery.isError && (!agent || agent.state === "pending")) {
    return (
      <div className="flex h-full flex-col">
        <div className="sticky top-0 z-10 flex items-center bg-background/80 px-4 py-3 backdrop-blur-sm empty:hidden">
          <SidebarOpenTrigger />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-sm font-medium">Couldn&apos;t load agent</p>
          <p className="max-w-sm text-xs text-muted-foreground">
            {syncQuery.error instanceof Error
              ? syncQuery.error.message
              : "Something went wrong. Please try again."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={() => void syncQuery.refetch()}
          >
            <RotateCw />
            Retry
          </Button>
        </div>
      </div>
    )
  }

  if (!agent || agent.state === "pending") {
    return <AgentProfileSkeleton />
  }

  const isOwner = agent.userId === me.id
  const subtitle = isOwner
    ? "Created by you"
    : ownerUser?.state === "ready"
      ? `Created by ${ownerUser.username}`
      : ownerUser?.state === "missing"
        ? "Created by Unknown"
        : null

  return (
    <AgentProfileReady
      key={`${agent.id}:${agent.updateTime.getTime()}`}
      agent={agent}
      isOwner={isOwner}
      subtitle={subtitle}
    />
  )
}

function AgentProfileReady({
  agent,
  isOwner,
  subtitle,
}: {
  agent: Agent
  isOwner: boolean
  subtitle: string | null
}) {
  const queryClient = useQueryClient()
  const { copy, copied } = useCopyToClipboard()
  const updateAgentMutation = useUpdateAgent()
  const deleteAgentMutation = useDeleteAgent()
  const createAgentMutation = useCreateAgent()

  const [deleteOpen, setDeleteOpen] = React.useState(false)

  const initialInternal = agent.internalSystemPrompt ?? ""
  const initialExternal = agent.externalSystemPrompt ?? ""

  const defaultValues: UpdateAgentFormValues = {
    alias: agent.alias,
    description: agent.description,
    internalSystemPrompt: initialInternal,
    internalSystemPromptVisibility: agent.internalSystemPromptVisibility,
    externalSystemPrompt: initialExternal,
    externalSystemPromptVisibility: agent.externalSystemPromptVisibility,
  }

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<UpdateAgentFormValues>({
    resolver: zodResolver(updateAgentFormSchema),
    defaultValues,
  })

  const watched = useWatch({ control })

  const alias = watched.alias ?? agent.alias
  const description = watched.description ?? agent.description
  const internalSystemPrompt = watched.internalSystemPrompt ?? initialInternal
  const internalVisibility =
    watched.internalSystemPromptVisibility ??
    agent.internalSystemPromptVisibility
  const externalSystemPrompt = watched.externalSystemPrompt ?? initialExternal
  const externalVisibility =
    watched.externalSystemPromptVisibility ??
    agent.externalSystemPromptVisibility

  const showInternalPrompt =
    isOwner ||
    (agent.internalSystemPromptVisibility === "PUBLIC" &&
      agent.internalSystemPrompt !== null)
  const showExternalPrompt =
    isOwner ||
    (agent.externalSystemPromptVisibility === "PUBLIC" &&
      agent.externalSystemPrompt !== null)

  const isDirty =
    alias.trim() !== agent.alias ||
    description.trim() !== agent.description ||
    internalSystemPrompt !== initialInternal ||
    internalVisibility !== agent.internalSystemPromptVisibility ||
    externalSystemPrompt !== initialExternal ||
    externalVisibility !== agent.externalSystemPromptVisibility

  const isBusy = updateAgentMutation.isPending

  function handleReset() {
    reset(defaultValues)
    clearErrors()
  }

  async function onSubmit(values: UpdateAgentFormValues) {
    if (!isOwner || !isDirty || isBusy) return

    clearErrors("root")

    try {
      await updateAgentMutation.mutateAsync({
        agentId: agent.id,
        ...(values.alias !== agent.alias && { alias: values.alias }),
        ...(values.description !== agent.description && {
          description: values.description,
        }),
        ...(values.internalSystemPrompt !== initialInternal && {
          internalSystemPrompt: values.internalSystemPrompt,
        }),
        ...(values.internalSystemPromptVisibility !==
          agent.internalSystemPromptVisibility && {
          internalSystemPromptVisibility: values.internalSystemPromptVisibility,
        }),
        ...(values.externalSystemPrompt !== initialExternal && {
          externalSystemPrompt: values.externalSystemPrompt,
        }),
        ...(values.externalSystemPromptVisibility !==
          agent.externalSystemPromptVisibility && {
          externalSystemPromptVisibility: values.externalSystemPromptVisibility,
        }),
      })
    } catch (error) {
      if (error instanceof KratosError) {
        switch (error.reason) {
          case "VERSION_CONFLICT":
            setError("root", {
              type: "VERSION_CONFLICT",
              message:
                "This agent was updated elsewhere. Reload to get the latest version.",
            })
            return
          case "AGENT_ALIAS_INVALID":
            setError("alias", { type: "server", message: error.message })
            return
          case "AGENT_DESCRIPTION_INVALID":
            setError("description", { type: "server", message: error.message })
            return
          case "AGENT_INTERNAL_SYSTEM_PROMPT_INVALID":
            setError("internalSystemPrompt", {
              type: "server",
              message: error.message,
            })
            return
          case "AGENT_EXTERNAL_SYSTEM_PROMPT_INVALID":
            setError("externalSystemPrompt", {
              type: "server",
              message: error.message,
            })
            return
        }
      }

      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to save agent. Please try again.",
      })
    }
  }

  function handleCopyLink() {
    if (typeof window === "undefined") return
    void copy(`${window.location.origin}/a/${agent.id}`)
  }

  async function handleDuplicate() {
    clearErrors("root")
    try {
      const baseAlias = `${agent.alias} (Copy)`
      const truncatedAlias = Array.from(baseAlias).slice(0, 100).join("")
      await createAgentMutation.mutateAsync({
        alias: truncatedAlias,
        description: agent.description,
        internalSystemPrompt:
          agent.internalSystemPromptVisibility === "PUBLIC"
            ? (agent.internalSystemPrompt ?? "")
            : "",
        internalSystemPromptVisibility: "PRIVATE",
        externalSystemPrompt:
          agent.externalSystemPromptVisibility === "PUBLIC"
            ? (agent.externalSystemPrompt ?? "")
            : "",
        externalSystemPromptVisibility: "PRIVATE",
      })
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error ? error.message : "Failed to duplicate agent.",
      })
    }
  }

  return (
    <form
      onSubmit={handleSubmit((values) => void onSubmit(values))}
      noValidate
      className="flex h-full flex-col overflow-hidden"
    >
      <div className="sticky top-0 z-10 flex items-center bg-background/80 px-4 py-3 backdrop-blur-sm empty:hidden">
        <SidebarOpenTrigger />
      </div>

      <div className="flex-1 overflow-y-auto chat-scrollbar">
        <div className="mx-auto w-full max-w-2xl space-y-6 px-6 pt-8 pb-10">
          <AgentProfileHero
            agent={agent}
            subtitle={subtitle}
            isOwner={isOwner}
            copied={copied}
            isDuplicating={createAgentMutation.isPending}
            onCopyLink={handleCopyLink}
            onDuplicate={() => void handleDuplicate()}
            onRequestDelete={() => {
              deleteAgentMutation.reset()
              setDeleteOpen(true)
            }}
          />

          {isOwner && (
            <>
              <Separator />

              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="agent-alias">Name</FieldLabel>
                  <Input
                    id="agent-alias"
                    placeholder="Virgo"
                    disabled={isBusy}
                    aria-invalid={!!errors.alias}
                    {...register("alias")}
                  />
                  <FieldDescription>
                    The display name shown for this agent in conversations.
                  </FieldDescription>
                  {errors.alias && <FieldError errors={[errors.alias]} />}
                </Field>

                <Field>
                  <FieldLabel htmlFor="agent-description">
                    Description
                  </FieldLabel>
                  <Textarea
                    id="agent-description"
                    placeholder="A helpful general-purpose assistant."
                    disabled={isBusy}
                    aria-invalid={!!errors.description}
                    {...register("description")}
                  />
                  <FieldDescription>
                    Optional summary of this agent&apos;s role or purpose.
                  </FieldDescription>
                  {errors.description && (
                    <FieldError errors={[errors.description]} />
                  )}
                </Field>
              </FieldGroup>
            </>
          )}

          {(showInternalPrompt || showExternalPrompt) && (
            <>
              <Separator />

              <FieldGroup>
                {showInternalPrompt && (
                  <Controller
                    control={control}
                    name="internalSystemPrompt"
                    render={({ field: promptField }) => (
                      <Controller
                        control={control}
                        name="internalSystemPromptVisibility"
                        render={({ field: visibilityField }) => (
                          <AgentPromptField
                            id="agent-internal-prompt"
                            label="Internal system prompt"
                            description="Instructions given to this agent to guide its own behavior and responses."
                            placeholder="You are Virgo, a helpful and concise assistant."
                            value={promptField.value}
                            visibility={visibilityField.value}
                            readOnly={!isOwner}
                            disabled={isBusy}
                            error={errors.internalSystemPrompt?.message}
                            onChange={promptField.onChange}
                            onVisibilityChange={
                              isOwner ? visibilityField.onChange : undefined
                            }
                          />
                        )}
                      />
                    )}
                  />
                )}

                {showExternalPrompt && (
                  <Controller
                    control={control}
                    name="externalSystemPrompt"
                    render={({ field: promptField }) => (
                      <Controller
                        control={control}
                        name="externalSystemPromptVisibility"
                        render={({ field: visibilityField }) => (
                          <AgentPromptField
                            id="agent-external-prompt"
                            label="External system prompt"
                            description="Context shared with other agents so they know who this agent is and what it does."
                            placeholder="Virgo is a helpful general-purpose assistant."
                            value={promptField.value}
                            visibility={visibilityField.value}
                            readOnly={!isOwner}
                            disabled={isBusy}
                            error={errors.externalSystemPrompt?.message}
                            onChange={promptField.onChange}
                            onVisibilityChange={
                              isOwner ? visibilityField.onChange : undefined
                            }
                          />
                        )}
                      />
                    )}
                  />
                )}
              </FieldGroup>
            </>
          )}

          {errors.root && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <FieldError role="alert">{errors.root.message}</FieldError>
              {errors.root.type === "VERSION_CONFLICT" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="cursor-pointer"
                  onClick={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ["agents", agent.id],
                    })
                  }}
                >
                  <RotateCw />
                  Reload
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {isOwner && isDirty && (
        <div className="shrink-0 border-t bg-background px-6 py-3">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              Unsaved changes
            </span>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                className="cursor-pointer"
                disabled={isBusy}
                onClick={handleReset}
              >
                Reset
              </Button>
              <Button
                type="submit"
                className="cursor-pointer"
                disabled={isBusy}
              >
                {isBusy ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {isOwner && (
        <DeleteAgentAlertDialog
          open={deleteOpen}
          alias={agent.alias}
          isPending={deleteAgentMutation.isPending}
          error={deleteAgentMutation.error}
          onOpenChange={(open) => {
            if (!open) deleteAgentMutation.reset()
            setDeleteOpen(open)
          }}
          onConfirm={() => {
            deleteAgentMutation.mutate(agent.id, {
              onSuccess: () => setDeleteOpen(false),
            })
          }}
        />
      )}
    </form>
  )
}

function AgentProfileSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="sticky top-0 z-10 flex items-center bg-background/80 px-4 py-3 backdrop-blur-sm empty:hidden">
        <SidebarOpenTrigger />
      </div>
      <div className="flex-1 overflow-y-auto chat-scrollbar">
        <div className="mx-auto w-full max-w-2xl space-y-6 px-6 pt-8 pb-10">
          <AgentProfileHeroSkeleton />

          <Separator />

          <FieldGroup>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-10" />
              <Skeleton className="h-7 w-full rounded-md" />
              <Skeleton className="h-3 w-64" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-16 w-full rounded-md" />
              <Skeleton className="h-3 w-64" />
            </div>
          </FieldGroup>

          <Separator />

          <FieldGroup>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-16 w-full rounded-md" />
              <Skeleton className="h-3 w-72" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-16 w-full rounded-md" />
              <Skeleton className="h-3 w-80" />
            </div>
          </FieldGroup>
        </div>
      </div>
    </div>
  )
}
