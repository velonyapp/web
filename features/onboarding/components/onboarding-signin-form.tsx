"use client"

import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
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
import { loginUser } from "@/services/login-user"

function trimWhitespace(value: string) {
  return value.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "")
}

const signinSchema = z.object({
  identifier: z
    .string()
    .transform(trimWhitespace)
    .refine((value) => value.length > 0, {
      message: "Username or email is required.",
    }),
  password: z
    .string()
    .transform(trimWhitespace)
    .refine((value) => value.length > 0, {
      message: "Password is required.",
    }),
})

type OnboardingSigninFormValues = z.infer<typeof signinSchema>

type OnboardingSigninFormProps = {
  nextPath?: string
}

export function OnboardingSigninForm({
  nextPath = "/",
}: OnboardingSigninFormProps) {
  const router = useRouter()

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingSigninFormValues>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  })

  async function onSubmit(values: OnboardingSigninFormValues) {
    clearErrors("root")

    try {
      await loginUser(values.identifier, values.password)
      router.replace(nextPath)
    } catch (error) {
      if (error instanceof KratosError && error.code === 401) {
        setError("root", {
          message: "Invalid username, email, or password.",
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
          <FieldLabel htmlFor="identifier">Username or Email</FieldLabel>
          <Input
            id="identifier"
            type="text"
            placeholder="johndoe or john@example.com"
            autoComplete="username"
            aria-invalid={!!errors.identifier}
            aria-describedby={
              errors.identifier ? "identifier-error" : undefined
            }
            required
            {...register("identifier")}
          />
          {errors.identifier && (
            <FieldError id="identifier-error" errors={[errors.identifier]} />
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            required
            {...register("password")}
          />
          {errors.password && (
            <FieldError id="password-error" errors={[errors.password]} />
          )}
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
            {isSubmitting ? "Signing In..." : "Sign In"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
