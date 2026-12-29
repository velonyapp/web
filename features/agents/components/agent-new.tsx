"use client"

import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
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
import { Textarea } from "@/components/ui/textarea"
import { SidebarOpenTrigger } from "@/features/app/sidebar-open-trigger"
import { AgentPromptField } from "@/features/agents/components/agent-prompt-field"
import { useCreateAgent } from "@/features/agents/hooks/use-create-agent"
import { KratosError } from "@/lib/api/errors"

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

const createAgentFormSchema = z.object({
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

type CreateAgentFormValues = z.infer<typeof createAgentFormSchema>

export function AgentNew() {
  const createAgentMutation = useCreateAgent()

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CreateAgentFormValues>({
    resolver: zodResolver(createAgentFormSchema),
    defaultValues: {
      alias: "",
      description: "",
      internalSystemPrompt: "",
      internalSystemPromptVisibility: "PRIVATE",
      externalSystemPrompt: "",
      externalSystemPromptVisibility: "PRIVATE",
    },
  })

  const isBusy = createAgentMutation.isPending

  async function onSubmit(values: CreateAgentFormValues) {
    clearErrors("root")

    try {
      await createAgentMutation.mutateAsync({
        alias: values.alias,
        description: values.description,
        internalSystemPrompt: values.internalSystemPrompt,
        internalSystemPromptVisibility: values.internalSystemPromptVisibility,
        externalSystemPrompt: values.externalSystemPrompt,
        externalSystemPromptVisibility: values.externalSystemPromptVisibility,
      })
    } catch (error) {
      if (error instanceof KratosError) {
        switch (error.reason) {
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
            : "Failed to create agent. Please try again.",
      })
    }
  }

  return (
    <div className="h-full overflow-y-auto chat-scrollbar">
      <div className="sticky top-0 z-10 flex items-center bg-background/80 px-4 py-3 backdrop-blur-sm empty:hidden">
        <SidebarOpenTrigger />
      </div>

      <div className="mx-auto w-full max-w-2xl space-y-6 px-6 pt-8 pb-12">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">New agent</h1>
          <p className="text-sm text-muted-foreground">
            Define an AI persona and its behavior in conversations.
          </p>
        </div>

        <Separator />

        <form
          onSubmit={handleSubmit((values) => void onSubmit(values))}
          noValidate
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="new-agent-alias">Name</FieldLabel>
              <Input
                id="new-agent-alias"
                data-new-agent-input=""
                placeholder="Virgo"
                aria-invalid={!!errors.alias}
                disabled={isBusy}
                {...register("alias")}
              />
              <FieldDescription>
                The display name shown for this agent in conversations.
              </FieldDescription>
              {errors.alias && <FieldError errors={[errors.alias]} />}
            </Field>

            <Field>
              <FieldLabel htmlFor="new-agent-description">
                Description
              </FieldLabel>
              <Textarea
                id="new-agent-description"
                placeholder="A helpful general-purpose assistant."
                aria-invalid={!!errors.description}
                disabled={isBusy}
                {...register("description")}
              />
              <FieldDescription>
                Optional summary of this agent&apos;s role or purpose.
              </FieldDescription>
              {errors.description && (
                <FieldError errors={[errors.description]} />
              )}
            </Field>

            <Separator />

            <Controller
              control={control}
              name="internalSystemPrompt"
              render={({ field: promptField }) => (
                <Controller
                  control={control}
                  name="internalSystemPromptVisibility"
                  render={({ field: visibilityField }) => (
                    <AgentPromptField
                      id="new-agent-internal-prompt"
                      label="Internal system prompt"
                      description="Instructions given to this agent to guide its own behavior and responses."
                      placeholder="You are Virgo, a helpful and concise assistant."
                      value={promptField.value}
                      visibility={visibilityField.value}
                      disabled={isBusy}
                      error={errors.internalSystemPrompt?.message}
                      onChange={promptField.onChange}
                      onVisibilityChange={visibilityField.onChange}
                    />
                  )}
                />
              )}
            />

            <Controller
              control={control}
              name="externalSystemPrompt"
              render={({ field: promptField }) => (
                <Controller
                  control={control}
                  name="externalSystemPromptVisibility"
                  render={({ field: visibilityField }) => (
                    <AgentPromptField
                      id="new-agent-external-prompt"
                      label="External system prompt"
                      description="Context shared with other agents so they know who this agent is and what it does."
                      placeholder="Virgo is a helpful general-purpose assistant."
                      value={promptField.value}
                      visibility={visibilityField.value}
                      disabled={isBusy}
                      error={errors.externalSystemPrompt?.message}
                      onChange={promptField.onChange}
                      onVisibilityChange={visibilityField.onChange}
                    />
                  )}
                />
              )}
            />

            {errors.root && (
              <FieldError role="alert">{errors.root.message}</FieldError>
            )}

            <div className="flex justify-end">
              <Button
                type="submit"
                className="cursor-pointer"
                disabled={isBusy}
              >
                {isBusy ? "Creating..." : "Create agent"}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </div>
    </div>
  )
}
