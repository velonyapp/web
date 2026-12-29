"use client"

import * as React from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Bookmark,
  Check,
  Eye,
  EyeOff,
  Link2,
  MoreVertical,
  RotateCw,
  Trash2,
} from "lucide-react"
import { cn } from "cn"
import { useQueryClient } from "@tanstack/react-query"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useSidebar } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { SidebarOpenTrigger } from "@/features/app/sidebar-open-trigger"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"
import { useUser } from "@/features/conversations/hooks/use-user"
import { DeleteModelAlertDialog } from "@/features/models/components/model-profile-dialogs"
import {
  ModelProfileHero,
  ModelProfileHeroSkeleton,
} from "@/features/models/components/model-profile-hero"
import { useCreateUserModel } from "@/features/models/hooks/use-create-user-model"
import { useDeleteModel } from "@/features/models/hooks/use-delete-model"
import { useDeleteUserModel } from "@/features/models/hooks/use-delete-user-model"
import { useModel } from "@/features/models/hooks/use-model"
import { useSyncModel } from "@/features/models/hooks/use-sync-model"
import { useSyncUserModel } from "@/features/models/hooks/use-sync-user-model"
import { useUpdateModel } from "@/features/models/hooks/use-update-model"
import { useUserModel } from "@/features/models/hooks/use-user-model"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { useMe } from "@/hooks/use-me"
import { useRedirect } from "@/hooks/use-redirect"
import { KratosError } from "@/lib/api/errors"
import type { Model, ModelProvider } from "@/types/model"
import type { UserModel } from "@/types/user-model"

const MODEL_PROVIDER_OPTIONS: {
  value: ModelProvider
  label: string
}[] = [
  { value: "OPENAI_COMPATIBLE", label: "OpenAI Compatible" },
  { value: "OPENAI_RESPONSES", label: "OpenAI Responses" },
  { value: "ANTHROPIC", label: "Anthropic" },
  { value: "GEMINI", label: "Gemini" },
]

const MODEL_PROVIDER_LABELS: Record<ModelProvider, string> = {
  OPENAI_COMPATIBLE: "OpenAI Compatible",
  OPENAI_RESPONSES: "OpenAI Responses",
  ANTHROPIC: "Anthropic",
  GEMINI: "Gemini",
}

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

const updateModelFormSchema = z
  .object({
    displayName: z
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
    provider: z.enum([
      "OPENAI_COMPATIBLE",
      "OPENAI_RESPONSES",
      "ANTHROPIC",
      "GEMINI",
    ]),
    baseUrl: z
      .string()
      .transform((value) => value.trim())
      .superRefine((value, ctx) => {
        if (value.length === 0) {
          ctx.addIssue({ code: "custom", message: "Base URL is required." })
          return
        }
        if (Array.from(value).length > 2048) {
          ctx.addIssue({
            code: "custom",
            message: "Base URL must not exceed 2,048 characters.",
          })
          return
        }
        if (hasDisallowedControlChars(value)) {
          ctx.addIssue({ code: "custom", message: "Invalid base URL." })
          return
        }
        try {
          const parsed = new URL(value)
          if (
            !parsed.host ||
            (parsed.protocol !== "http:" && parsed.protocol !== "https:")
          ) {
            ctx.addIssue({
              code: "custom",
              message: "Base URL must be a valid http:// or https:// URL.",
            })
          }
        } catch {
          ctx.addIssue({
            code: "custom",
            message: "Base URL must be a valid http:// or https:// URL.",
          })
        }
      }),
    baseModel: z
      .string()
      .transform((value) => value.trim())
      .superRefine((value, ctx) => {
        if (value.length === 0) {
          ctx.addIssue({ code: "custom", message: "Model is required." })
          return
        }
        if (Array.from(value).length > 255) {
          ctx.addIssue({
            code: "custom",
            message: "Model must not exceed 255 characters.",
          })
          return
        }
        if (hasDisallowedControlChars(value)) {
          ctx.addIssue({
            code: "custom",
            message: "Model contains invalid characters.",
          })
        }
      }),
    apiKeyMode: z.enum(["keep", "set", "clear"]),
    apiKey: z
      .string()
      .transform((value) => value.trim())
      .superRefine((value, ctx) => {
        if (value.length === 0) return
        if (new TextEncoder().encode(value).length > 512) {
          ctx.addIssue({
            code: "custom",
            message: "API key must not exceed 512 bytes.",
          })
          return
        }
        if (hasDisallowedControlChars(value)) {
          ctx.addIssue({
            code: "custom",
            message: "API key contains invalid characters.",
          })
        }
      }),
  })
  .superRefine((values, ctx) => {
    if (values.apiKeyMode === "set" && values.apiKey.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["apiKey"],
        message: "API key must not be empty.",
      })
    }
  })

type UpdateModelFormValues = z.infer<typeof updateModelFormSchema>

type ModelProfileProps = {
  modelId: string
}

export function ModelProfile({ modelId }: ModelProfileProps) {
  const { data: me } = useMe()
  const { data: model } = useModel(modelId)
  const syncQuery = useSyncModel(modelId)

  const isNonOwnerReady =
    model?.state === "ready" && Boolean(model.userId) && model.userId !== me.id

  useSyncUserModel(modelId, isNonOwnerReady)
  const { data: userModel } = useUserModel(modelId)

  const ownerIds = React.useMemo(
    () => (isNonOwnerReady ? [model.userId] : []),
    [isNonOwnerReady, model]
  )
  useSyncUsers(ownerIds)
  const { data: ownerUser } = useUser(ownerIds[0] ?? "")

  useRedirect(model?.state === "missing", "/m")

  if (model?.state === "missing") {
    return null
  }

  if (syncQuery.isError && (!model || model.state === "pending")) {
    return (
      <div className="relative flex h-full flex-col">
        <SidebarOpenTrigger className="absolute top-3 left-3 z-10" />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-sm font-medium">Couldn&apos;t load model</p>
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

  if (!model || model.state === "pending") {
    return <ModelProfileSkeleton />
  }

  const isOwner = model.userId === me.id
  const subtitle = isOwner
    ? "Created by you"
    : ownerUser?.state === "ready"
      ? `Created by ${ownerUser.username}`
      : ownerUser?.state === "missing"
        ? "Created by Unknown"
        : null

  return (
    <ModelProfileReady
      key={`${model.id}:${model.updateTime.getTime()}`}
      model={model}
      userModel={userModel}
      isOwner={isOwner}
      subtitle={subtitle}
    />
  )
}

function ModelProfileReady({
  model,
  userModel,
  isOwner,
  subtitle,
}: {
  model: Model
  userModel: UserModel | undefined
  isOwner: boolean
  subtitle: string | null
}) {
  const queryClient = useQueryClient()
  const { isMobile } = useSidebar()
  const { copy, copied } = useCopyToClipboard()
  const updateModelMutation = useUpdateModel()
  const deleteModelMutation = useDeleteModel()
  const createUserModelMutation = useCreateUserModel()
  const deleteUserModelMutation = useDeleteUserModel()

  const [showApiKey, setShowApiKey] = React.useState(false)
  const [deleteOpen, setDeleteOpen] = React.useState(false)

  const defaultValues: UpdateModelFormValues = {
    displayName: model.displayName,
    description: model.description,
    provider: model.provider,
    baseUrl: model.baseUrl,
    baseModel: model.baseModel,
    apiKeyMode: "keep",
    apiKey: "",
  }

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<UpdateModelFormValues>({
    resolver: zodResolver(updateModelFormSchema),
    defaultValues,
  })

  const watched = useWatch({ control })

  const displayName = watched.displayName ?? model.displayName
  const description = watched.description ?? model.description
  const provider = watched.provider ?? model.provider
  const baseUrl = watched.baseUrl ?? model.baseUrl
  const baseModel = watched.baseModel ?? model.baseModel
  const apiKeyMode = watched.apiKeyMode ?? "keep"
  const apiKey = watched.apiKey ?? ""

  const isDirty =
    displayName.trim() !== model.displayName ||
    description.trim() !== model.description ||
    provider !== model.provider ||
    baseUrl.trim() !== model.baseUrl ||
    baseModel.trim() !== model.baseModel ||
    apiKeyMode !== "keep"

  const isBusy = updateModelMutation.isPending

  function handleReset() {
    reset(defaultValues)
    setShowApiKey(false)
    clearErrors()
  }

  async function onSubmit(values: UpdateModelFormValues) {
    if (!isOwner || !isDirty || isBusy) return

    clearErrors("root")

    let nextApiKey: string | null | undefined = undefined
    if (values.apiKeyMode === "clear") {
      nextApiKey = null
    } else if (values.apiKeyMode === "set") {
      nextApiKey = values.apiKey
    }

    try {
      await updateModelMutation.mutateAsync({
        modelId: model.id,
        ...(values.displayName !== model.displayName && {
          displayName: values.displayName,
        }),
        ...(values.description !== model.description && {
          description: values.description,
        }),
        ...(values.provider !== model.provider && {
          provider: values.provider,
        }),
        ...(values.baseUrl !== model.baseUrl && { baseUrl: values.baseUrl }),
        ...(values.baseModel !== model.baseModel && {
          baseModel: values.baseModel,
        }),
        ...(nextApiKey !== undefined && { apiKey: nextApiKey }),
      })
    } catch (error) {
      if (error instanceof KratosError) {
        switch (error.reason) {
          case "VERSION_CONFLICT":
            setError("root", {
              type: "VERSION_CONFLICT",
              message:
                "This model was updated elsewhere. Reload to get the latest version.",
            })
            return
          case "MODEL_DISPLAY_NAME_INVALID":
            setError("displayName", { type: "server", message: error.message })
            return
          case "MODEL_DESCRIPTION_INVALID":
            setError("description", { type: "server", message: error.message })
            return
          case "MODEL_BASE_URL_INVALID":
            setError("baseUrl", { type: "server", message: error.message })
            return
          case "MODEL_BASE_MODEL_INVALID":
            setError("baseModel", { type: "server", message: error.message })
            return
          case "MODEL_API_KEY_INVALID":
            setError("apiKey", { type: "server", message: error.message })
            return
        }
      }

      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to save model. Please try again.",
      })
    }
  }

  function handleCopyLink() {
    if (typeof window === "undefined") return
    void copy(`${window.location.origin}/m/${model.id}`)
  }

  const saveState: "pending" | "saved" | "unsaved" =
    !userModel || userModel.state === "pending"
      ? "pending"
      : userModel.state === "ready"
        ? "saved"
        : "unsaved"

  const isSaved = saveState === "saved"
  const isSaving =
    createUserModelMutation.isPending || deleteUserModelMutation.isPending

  async function handleToggleSave() {
    if (isOwner || isSaving || saveState === "pending") return

    clearErrors("root")
    try {
      if (saveState === "saved" && userModel?.state === "ready") {
        await deleteUserModelMutation.mutateAsync(userModel.id)
      } else if (saveState === "unsaved") {
        await createUserModelMutation.mutateAsync(model.id)
      }
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : saveState === "saved"
              ? "Failed to unsave model."
              : "Failed to save model.",
      })
    }
  }

  return (
    <form
      onSubmit={handleSubmit((values) => void onSubmit(values))}
      noValidate
      className="relative flex h-full flex-col overflow-hidden"
    >
      <SidebarOpenTrigger className="absolute top-3 left-3 z-10" />

      <div className="flex-1 overflow-y-auto chat-scrollbar">
        <div className="mx-auto w-full max-w-2xl space-y-6 px-6 pt-6 pb-10">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-end gap-0.5">
              {!isOwner &&
                (saveState === "pending" ? (
                  <Skeleton className="size-8 rounded-md" />
                ) : (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-lg"
                          aria-label={isSaved ? "Unsave model" : "Save model"}
                          aria-pressed={isSaved}
                          onClick={() => void handleToggleSave()}
                          className={cn(
                            "cursor-pointer",
                            isSaved
                              ? "text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        />
                      }
                    >
                      <Bookmark className={cn(isSaved && "fill-current")} />
                    </TooltipTrigger>
                    <TooltipContent side="bottom" align="end" hidden={isMobile}>
                      {isSaved ? "Unsave" : "Save"}
                    </TooltipContent>
                  </Tooltip>
                ))}

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      aria-label={copied ? "Link copied" : "Copy link"}
                      onClick={handleCopyLink}
                      className="cursor-pointer text-muted-foreground hover:text-foreground"
                    />
                  }
                >
                  {copied ? <Check /> : <Link2 />}
                </TooltipTrigger>
                <TooltipContent side="bottom" align="end" hidden={isMobile}>
                  {copied ? "Link copied" : "Copy link"}
                </TooltipContent>
              </Tooltip>

              {isOwner && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-lg"
                        aria-label="Model options"
                        className="cursor-pointer text-muted-foreground hover:text-foreground"
                      />
                    }
                  >
                    <MoreVertical />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    side="bottom"
                    className="w-auto"
                  >
                    <DropdownMenuItem
                      variant="destructive"
                      className="cursor-pointer whitespace-nowrap"
                      onClick={() => {
                        deleteModelMutation.reset()
                        setDeleteOpen(true)
                      }}
                    >
                      <Trash2 />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            <ModelProfileHero model={model} subtitle={subtitle} />
          </div>

          <Separator />

          {isOwner && (
            <>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="model-display-name">Name</FieldLabel>
                  <Input
                    id="model-display-name"
                    placeholder="DeepSeek V4 Pro"
                    disabled={isBusy}
                    aria-invalid={!!errors.displayName}
                    {...register("displayName")}
                  />
                  <FieldDescription>
                    A short name to identify this model.
                  </FieldDescription>
                  {errors.displayName && (
                    <FieldError errors={[errors.displayName]} />
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="model-description">
                    Description
                  </FieldLabel>
                  <Textarea
                    id="model-description"
                    placeholder="Flagship model for complex reasoning and coding."
                    disabled={isBusy}
                    aria-invalid={!!errors.description}
                    {...register("description")}
                  />
                  <FieldDescription>
                    Optional notes about what this model is for.
                  </FieldDescription>
                  {errors.description && (
                    <FieldError errors={[errors.description]} />
                  )}
                </Field>
              </FieldGroup>

              <Separator />
            </>
          )}

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="model-provider">API protocol</FieldLabel>
              <Controller
                control={control}
                name="provider"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (value && isOwner) {
                        field.onChange(value as ModelProvider)
                      }
                    }}
                    disabled={!isOwner || isBusy}
                  >
                    <SelectTrigger id="model-provider" className="w-full">
                      <SelectValue>
                        {MODEL_PROVIDER_LABELS[field.value]}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {MODEL_PROVIDER_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldDescription>
                The request and response format used by the endpoint.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="model-base-url">Base URL</FieldLabel>
              <Input
                id="model-base-url"
                type="url"
                placeholder="https://api.deepseek.com"
                disabled={!isOwner || isBusy}
                aria-invalid={!!errors.baseUrl}
                {...register("baseUrl")}
              />
              <FieldDescription>
                The root URL of the API endpoint, including any path prefix.
              </FieldDescription>
              {errors.baseUrl && <FieldError errors={[errors.baseUrl]} />}
            </Field>

            <Field>
              <FieldLabel htmlFor="model-base-model">Model</FieldLabel>
              <Input
                id="model-base-model"
                placeholder="deepseek-v4-pro"
                disabled={!isOwner || isBusy}
                aria-invalid={!!errors.baseModel}
                {...register("baseModel")}
              />
              <FieldDescription>
                The model identifier sent to the API in each request.
              </FieldDescription>
              {errors.baseModel && <FieldError errors={[errors.baseModel]} />}
            </Field>

            <Field>
              <FieldLabel htmlFor="model-api-key">API key</FieldLabel>

              {!isOwner ? (
                <Input
                  id="model-api-key"
                  type={model.apiKeySet ? "password" : "text"}
                  disabled
                  value={model.apiKeySet ? "••••••••••••" : "Not set"}
                  className="text-muted-foreground"
                />
              ) : (
                <InputGroup>
                  <InputGroupInput
                    id="model-api-key"
                    type={
                      model.apiKeySet && apiKeyMode === "keep"
                        ? "password"
                        : showApiKey
                          ? "text"
                          : "password"
                    }
                    value={
                      model.apiKeySet && apiKeyMode === "keep"
                        ? "••••••••••••"
                        : apiKey
                    }
                    onFocus={(event) => {
                      if (model.apiKeySet && apiKeyMode === "keep") {
                        event.currentTarget.select()
                      }
                    }}
                    onKeyDown={(event) => {
                      if (
                        model.apiKeySet &&
                        apiKeyMode === "keep" &&
                        (event.key === "Backspace" || event.key === "Delete")
                      ) {
                        event.preventDefault()
                        setValue("apiKeyMode", "clear")
                        setValue("apiKey", "")
                        setShowApiKey(false)
                        clearErrors("apiKey")
                      }
                    }}
                    onPaste={(event) => {
                      if (model.apiKeySet && apiKeyMode === "keep") {
                        event.preventDefault()
                        const pasted = event.clipboardData.getData("text")
                        if (pasted) {
                          setValue("apiKeyMode", "set")
                          setValue("apiKey", pasted)
                          clearErrors("apiKey")
                        }
                      }
                    }}
                    onChange={(event) => {
                      clearErrors("apiKey")
                      if (model.apiKeySet && apiKeyMode === "keep") {
                        const typed = event.target.value.replace(/•/g, "")
                        if (typed.length > 0) {
                          setValue("apiKeyMode", "set")
                          setValue("apiKey", typed)
                        } else {
                          setValue("apiKeyMode", "clear")
                          setValue("apiKey", "")
                        }
                        return
                      }

                      const next = event.target.value
                      setValue("apiKey", next)
                      if (next.length > 0) {
                        setValue("apiKeyMode", "set")
                      } else if (model.apiKeySet) {
                        setValue("apiKeyMode", "clear")
                        setShowApiKey(false)
                      } else {
                        setValue("apiKeyMode", "keep")
                        setShowApiKey(false)
                      }
                    }}
                    placeholder="sk-..."
                    disabled={isBusy}
                    aria-invalid={!!errors.apiKey}
                  />
                  <InputGroupAddon align="inline-end">
                    {apiKeyMode === "set" && apiKey && (
                      <InputGroupButton
                        size="icon-xs"
                        aria-label={
                          showApiKey ? "Hide API key" : "Show API key"
                        }
                        className="cursor-pointer text-muted-foreground hover:text-foreground"
                        disabled={isBusy}
                        onClick={() => setShowApiKey((prev) => !prev)}
                      >
                        {showApiKey ? <EyeOff /> : <Eye />}
                      </InputGroupButton>
                    )}
                    {model.apiKeySet && apiKeyMode === "keep" && (
                      <InputGroupButton
                        size="xs"
                        className="cursor-pointer text-muted-foreground hover:text-foreground"
                        disabled={isBusy}
                        onClick={() => {
                          setValue("apiKeyMode", "clear")
                          setValue("apiKey", "")
                          setShowApiKey(false)
                          clearErrors("apiKey")
                        }}
                      >
                        Clear
                      </InputGroupButton>
                    )}
                    {model.apiKeySet && apiKeyMode === "clear" && (
                      <InputGroupButton
                        size="xs"
                        className="cursor-pointer text-muted-foreground hover:text-foreground"
                        disabled={isBusy}
                        onClick={() => {
                          setValue("apiKeyMode", "keep")
                          setValue("apiKey", "")
                          setShowApiKey(false)
                          clearErrors("apiKey")
                        }}
                      >
                        Undo
                      </InputGroupButton>
                    )}
                    {model.apiKeySet && apiKeyMode === "set" && (
                      <InputGroupButton
                        size="xs"
                        className="cursor-pointer text-muted-foreground hover:text-foreground"
                        disabled={isBusy}
                        onClick={() => {
                          setValue("apiKeyMode", "keep")
                          setValue("apiKey", "")
                          setShowApiKey(false)
                          clearErrors("apiKey")
                        }}
                      >
                        Cancel
                      </InputGroupButton>
                    )}
                  </InputGroupAddon>
                </InputGroup>
              )}

              <FieldDescription>
                {isOwner
                  ? "Optional secret key sent with requests. Stored encrypted and never shown again."
                  : "Whether an API key is configured for this model."}
              </FieldDescription>
              {errors.apiKey && <FieldError errors={[errors.apiKey]} />}
            </Field>
          </FieldGroup>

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
                      queryKey: ["models", model.id],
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
        <DeleteModelAlertDialog
          open={deleteOpen}
          displayName={model.displayName}
          isPending={deleteModelMutation.isPending}
          error={deleteModelMutation.error}
          onOpenChange={(open) => {
            if (!open) deleteModelMutation.reset()
            setDeleteOpen(open)
          }}
          onConfirm={() => {
            deleteModelMutation.mutate(model.id, {
              onSuccess: () => setDeleteOpen(false),
            })
          }}
        />
      )}
    </form>
  )
}

function ModelProfileSkeleton() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <SidebarOpenTrigger className="absolute top-3 left-3 z-10" />
      <div className="flex-1 overflow-y-auto chat-scrollbar">
        <div className="mx-auto w-full max-w-2xl space-y-6 px-6 pt-6 pb-10">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-end gap-0.5">
              <Skeleton className="size-8 rounded-md" />
              <Skeleton className="size-8 rounded-md" />
            </div>

            <ModelProfileHeroSkeleton />
          </div>

          <Separator />

          <FieldGroup>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-10" />
              <Skeleton className="h-7 w-full rounded-md" />
              <Skeleton className="h-3 w-52" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-16 w-full rounded-md" />
              <Skeleton className="h-3 w-60" />
            </div>
          </FieldGroup>

          <Separator />

          <FieldGroup>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-7 w-full rounded-md" />
              <Skeleton className="h-3 w-64" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-7 w-full rounded-md" />
              <Skeleton className="h-3 w-72" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-12" />
              <Skeleton className="h-7 w-full rounded-md" />
              <Skeleton className="h-3 w-60" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-14" />
              <Skeleton className="h-7 w-full rounded-md" />
              <Skeleton className="h-3 w-80" />
            </div>
          </FieldGroup>
        </div>
      </div>
    </div>
  )
}
