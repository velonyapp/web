"use client"

import * as React from "react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { AgentPromptVisibility } from "@/types/agent"

type AgentPromptFieldProps = {
  id: string
  label: string
  description: string
  placeholder?: string
  value: string
  visibility: AgentPromptVisibility
  readOnly?: boolean
  disabled?: boolean
  error?: string
  onChange?: (value: string) => void
  onVisibilityChange?: (visibility: AgentPromptVisibility) => void
}

export function AgentPromptField({
  id,
  label,
  description,
  placeholder,
  value,
  visibility,
  readOnly = false,
  disabled = false,
  error,
  onChange,
  onVisibilityChange,
}: AgentPromptFieldProps) {
  const publicSwitchId = `${id}-public`

  return (
    <Field>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {!readOnly && onVisibilityChange && (
          <div className="flex items-center gap-2">
            <Label
              htmlFor={publicSwitchId}
              className="cursor-pointer font-normal text-muted-foreground"
            >
              Public
            </Label>
            <Switch
              id={publicSwitchId}
              checked={visibility === "PUBLIC"}
              disabled={disabled}
              className="cursor-pointer"
              onCheckedChange={(checked) =>
                onVisibilityChange(checked ? "PUBLIC" : "PRIVATE")
              }
            />
          </div>
        )}
      </div>

      <Textarea
        id={id}
        value={value}
        placeholder={readOnly ? undefined : placeholder}
        readOnly={readOnly}
        disabled={disabled}
        aria-invalid={!!error}
        onChange={(event) => onChange?.(event.target.value)}
      />

      <FieldDescription>{description}</FieldDescription>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
