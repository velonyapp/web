"use client"

import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff } from "lucide-react"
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
import { Textarea } from "@/components/ui/textarea"
import { SidebarOpenTrigger } from "@/features/app/sidebar-open-trigger"
import { useCreateModel } from "@/features/models/hooks/use-create-model"
import { KratosError } from "@/lib/api/errors"
import type { ModelProvider } from "@/types/model"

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

const createModelFormSchema = z.object({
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

type CreateModelFormValues = z.infer<typeof createModelFormSchema>

export function ModelNew() {
  const createModelMutation = useCreateModel()
  const [showApiKey, setShowApiKey] = React.useState(false)

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CreateModelFormValues>({
    resolver: zodResolver(createModelFormSchema),
    defaultValues: {
      displayName: "",
      description: "",
      provider: "OPENAI_COMPATIBLE",
      baseUrl: "",
      baseModel: "",
      apiKey: "",
    },
  })

  const isBusy = createModelMutation.isPending

  async function onSubmit(values: CreateModelFormValues) {
    clearErrors("root")

    try {
      await createModelMutation.mutateAsync({
        displayName: values.displayName,
        description: values.description,
        provider: values.provider,
        baseUrl: values.baseUrl,
        baseModel: values.baseModel,
        ...(values.apiKey ? { apiKey: values.apiKey } : {}),
      })
    } catch (error) {
      if (error instanceof KratosError) {
        switch (error.reason) {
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
            : "Failed to create model. Please try again.",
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
          <h1 className="text-xl font-semibold tracking-tight">New model</h1>
          <p className="text-sm text-muted-foreground">
            Configure an AI model endpoint for your agents.
          </p>
        </div>

        <Separator />

        <form
          onSubmit={handleSubmit((values) => void onSubmit(values))}
          noValidate
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="new-model-display-name">Name</FieldLabel>
              <Input
                id="new-model-display-name"
                data-new-model-input=""
                placeholder="DeepSeek V4 Pro"
                aria-invalid={!!errors.displayName}
                disabled={isBusy}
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
              <FieldLabel htmlFor="new-model-description">
                Description
              </FieldLabel>
              <Textarea
                id="new-model-description"
                placeholder="Flagship model for complex reasoning and coding."
                aria-invalid={!!errors.description}
                disabled={isBusy}
                {...register("description")}
              />
              <FieldDescription>
                Optional notes about what this model is for.
              </FieldDescription>
              {errors.description && (
                <FieldError errors={[errors.description]} />
              )}
            </Field>

            <Separator />

            <Field>
              <FieldLabel htmlFor="new-model-provider">API protocol</FieldLabel>
              <Controller
                control={control}
                name="provider"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (value) field.onChange(value as ModelProvider)
                    }}
                    disabled={isBusy}
                  >
                    <SelectTrigger id="new-model-provider" className="w-full">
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
              <FieldLabel htmlFor="new-model-base-url">Base URL</FieldLabel>
              <Input
                id="new-model-base-url"
                type="url"
                placeholder="https://api.deepseek.com"
                aria-invalid={!!errors.baseUrl}
                disabled={isBusy}
                {...register("baseUrl")}
              />
              <FieldDescription>
                The root URL of the API endpoint, including any path prefix.
              </FieldDescription>
              {errors.baseUrl && <FieldError errors={[errors.baseUrl]} />}
            </Field>

            <Field>
              <FieldLabel htmlFor="new-model-base-model">Model</FieldLabel>
              <Input
                id="new-model-base-model"
                placeholder="deepseek-v4-pro"
                aria-invalid={!!errors.baseModel}
                disabled={isBusy}
                {...register("baseModel")}
              />
              <FieldDescription>
                The model identifier sent to the API in each request.
              </FieldDescription>
              {errors.baseModel && <FieldError errors={[errors.baseModel]} />}
            </Field>

            <Field>
              <FieldLabel htmlFor="new-model-api-key">API key</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="new-model-api-key"
                  type={showApiKey ? "text" : "password"}
                  placeholder="sk-..."
                  aria-invalid={!!errors.apiKey}
                  disabled={isBusy}
                  {...register("apiKey")}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    aria-label={showApiKey ? "Hide API key" : "Show API key"}
                    className="cursor-pointer text-muted-foreground hover:text-foreground"
                    disabled={isBusy}
                    onClick={() => setShowApiKey((prev) => !prev)}
                  >
                    {showApiKey ? <EyeOff /> : <Eye />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>
                Optional secret key sent with requests. Stored encrypted and
                never shown again.
              </FieldDescription>
              {errors.apiKey && <FieldError errors={[errors.apiKey]} />}
            </Field>

            {errors.root && (
              <FieldError role="alert">{errors.root.message}</FieldError>
            )}

            <div className="flex justify-end">
              <Button
                type="submit"
                className="cursor-pointer"
                disabled={isBusy}
              >
                {isBusy ? "Creating..." : "Create model"}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </div>
    </div>
  )
}
