"use client"

import { useRouter } from "next/navigation"
import { cn } from "cn"
import { Check, Circle } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { KratosError } from "@/lib/api/errors"
import { registerUser } from "@/services/register-user"

function trimWhitespace(value: string) {
  return value.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "")
}

const passwordRequirements = [
  {
    label: "8–64 characters",
    test: (value: string) => {
      const length = Array.from(value).length
      return length >= 8 && length <= 64
    },
  },
  {
    label: "Uppercase and lowercase letters",
    test: (value: string) => /\p{Lu}/u.test(value) && /\p{Ll}/u.test(value),
  },
  {
    label: "At least one number",
    test: (value: string) => /\p{Nd}/u.test(value),
  },
  {
    label: "At least one special character",
    test: (value: string) => /[\p{P}\p{S}]/u.test(value),
  },
]

const signupSchema = z.object({
  username: z
    .string()
    .transform(trimWhitespace)
    .superRefine((value, ctx) => {
      if (/[^\p{L}\p{N}_]/u.test(value)) {
        ctx.addIssue({
          code: "custom",
          message:
            "Username must contain only letters, numbers, and underscores.",
        })
        return
      }

      const length = Array.from(value).length

      if (length < 3) {
        ctx.addIssue({
          code: "custom",
          message: "Username must be at least 3 characters long.",
        })
        return
      }

      if (length > 31) {
        ctx.addIssue({
          code: "custom",
          message: "Username must not exceed 31 characters.",
        })
      }
    }),
  password: z
    .string()
    .transform(trimWhitespace)
    .superRefine((value, ctx) => {
      for (const requirement of passwordRequirements) {
        if (!requirement.test(value)) {
          ctx.addIssue({
            code: "custom",
            message: requirement.label,
          })
        }
      }

      if (/\p{White_Space}/u.test(value)) {
        ctx.addIssue({
          code: "custom",
          message: "Password must not contain whitespace.",
        })
      }
    }),
})

type OnboardingSignupFormValues = z.infer<typeof signupSchema>

type OnboardingSignupFormProps = {
  nextPath?: string
}

export function OnboardingSignupForm({
  nextPath = "/",
}: OnboardingSignupFormProps) {
  const router = useRouter()

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingSignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
    defaultValues: {
      username: "",
      password: "",
    },
  })

  const password = trimWhitespace(useWatch({ control, name: "password" }))

  const hasWhitespace = /\p{White_Space}/u.test(password)
  const isTooLong = Array.from(password).length > 64

  async function onSubmit(values: OnboardingSignupFormValues) {
    clearErrors("root")

    try {
      await registerUser(values.username, values.password)
      const emailHref =
        nextPath !== "/"
          ? `/onboarding/email?next=${encodeURIComponent(nextPath)}`
          : "/onboarding/email"
      router.replace(emailHref)
    } catch (error) {
      if (
        error instanceof KratosError &&
        error.reason === "USERNAME_ALREADY_EXISTS"
      ) {
        setError("username", {
          type: "server",
          message: "Username already exists.",
        })
        return
      }

      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <Input
            id="username"
            type="text"
            placeholder="johndoe"
            autoComplete="username"
            aria-invalid={!!errors.username}
            aria-describedby={errors.username ? "username-error" : undefined}
            required
            {...register("username")}
          />
          {errors.username && (
            <FieldError id="username-error" errors={[errors.username]} />
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            aria-describedby="password-requirements"
            required
            {...register("password")}
          />
          <div id="password-requirements" className="flex flex-col gap-2">
            <ul className="flex flex-col gap-1 text-xs">
              {passwordRequirements.map(({ label, test }) => {
                const valid = test(password)

                return (
                  <li
                    key={label}
                    className={cn(
                      "flex items-center gap-2",
                      valid ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {valid ? (
                      <Check className="size-3 shrink-0 text-[#416b3f] dark:text-[#a3be8c]" />
                    ) : (
                      <Circle className="size-3 shrink-0" />
                    )}
                    <span className="sr-only">
                      {valid ? "Met: " : "Not met: "}
                    </span>
                    {label}
                  </li>
                )
              })}
            </ul>
            {hasWhitespace && (
              <FieldError>Password must not contain whitespace.</FieldError>
            )}
            {isTooLong && (
              <FieldError>Password must not exceed 64 characters.</FieldError>
            )}
          </div>
        </Field>
        <Field>
          {errors.root && (
            <FieldError role="alert">{errors.root.message}</FieldError>
          )}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer"
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
