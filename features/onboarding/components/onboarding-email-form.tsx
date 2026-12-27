"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { REGEXP_ONLY_DIGITS } from "input-otp"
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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { OnboardingShell } from "@/features/onboarding/components/onboarding-shell"
import { KratosError } from "@/lib/api/errors"
import { confirmEmailChange } from "@/services/confirm-email-change"
import { requestEmailChange } from "@/services/request-email-change"
import type { User } from "@/types/user"

function trimWhitespace(value: string) {
  return value.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "")
}

const emailSchema = z.object({
  email: z
    .string()
    .transform(trimWhitespace)
    .pipe(z.email("Please enter a valid email address.")),
})

type OnboardingEmailFormValues = z.infer<typeof emailSchema>

type OnboardingEmailFormProps = {
  nextPath?: string
}

export function OnboardingEmailForm({
  nextPath = "/",
}: OnboardingEmailFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()

  const [step, setStep] = React.useState<"request" | "confirm">("request")
  const [pendingEmail, setPendingEmail] = React.useState("")
  const [otp, setOtp] = React.useState("")
  const [confirmError, setConfirmError] = React.useState<string | null>(null)
  const [cooldownSeconds, setCooldownSeconds] = React.useState(0)
  const [isRequesting, setIsRequesting] = React.useState(false)
  const [isConfirming, setIsConfirming] = React.useState(false)

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<OnboardingEmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  })

  const isBusy = isRequesting || isConfirming

  const signinHref =
    nextPath !== "/"
      ? `/onboarding/signin?next=${encodeURIComponent(nextPath)}`
      : "/onboarding/signin"

  const avatarHref =
    nextPath !== "/"
      ? `/onboarding/avatar?next=${encodeURIComponent(nextPath)}`
      : "/onboarding/avatar"

  React.useEffect(() => {
    if (step !== "confirm" || cooldownSeconds <= 0) {
      return
    }

    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0))
    }, 1000)

    return () => {
      window.clearInterval(timer)
    }
  }, [step, cooldownSeconds])

  function handleSkip() {
    router.replace(avatarHref)
  }

  async function handleRequestSubmit(values: OnboardingEmailFormValues) {
    clearErrors("email")
    setIsRequesting(true)

    try {
      await requestEmailChange(values.email)
      setPendingEmail(values.email)
      setOtp("")
      setConfirmError(null)
      setCooldownSeconds(60)
      setStep("confirm")
    } catch (error) {
      if (error instanceof KratosError) {
        if (error.code === 401) {
          router.replace(signinHref)
          return
        }

        if (error.reason === "EMAIL_ALREADY_EXISTS") {
          setError("email", {
            type: "server",
            message: "This email address is already in use.",
          })
          return
        }

        if (error.code === 429) {
          setError("email", {
            type: "server",
            message: "Please wait before requesting another verification code.",
          })
          return
        }
      }

      setError("email", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "Failed to send verification code. Please try again.",
      })
    } finally {
      setIsRequesting(false)
    }
  }

  async function handleConfirmSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (otp.length !== 6 || isBusy) {
      return
    }

    setConfirmError(null)
    setIsConfirming(true)

    try {
      const updatedUser = await confirmEmailChange(otp)
      queryClient.setQueryData<User>(["users", "me"], updatedUser)
      router.replace(avatarHref)
    } catch (error) {
      if (error instanceof KratosError) {
        if (error.code === 401) {
          router.replace(signinHref)
          return
        }

        if (error.reason === "REQUEST_TOKEN_INVALID") {
          setConfirmError("Invalid verification code.")
          return
        }

        if (error.reason === "CHANGE_REQUEST_EXPIRED") {
          setConfirmError(
            "Verification code has expired. Please request a new one."
          )
          return
        }

        if (error.reason === "CHANGE_NOT_REQUESTED") {
          setConfirmError(
            "No pending email verification found. Please request a new code."
          )
          return
        }

        if (error.reason === "EMAIL_ALREADY_EXISTS") {
          setConfirmError("This email address is already in use.")
          return
        }
      }

      setConfirmError(
        error instanceof Error
          ? error.message
          : "Failed to verify email. Please try again."
      )
    } finally {
      setIsConfirming(false)
    }
  }

  async function handleResend() {
    if (cooldownSeconds > 0 || isBusy || !pendingEmail) {
      return
    }

    setConfirmError(null)
    setIsRequesting(true)

    try {
      await requestEmailChange(pendingEmail)
      setOtp("")
      setCooldownSeconds(60)
    } catch (error) {
      if (error instanceof KratosError) {
        if (error.code === 401) {
          router.replace(signinHref)
          return
        }

        if (error.code === 429) {
          setConfirmError(
            "Please wait before requesting another verification code."
          )
          return
        }
      }

      setConfirmError(
        error instanceof Error
          ? error.message
          : "Failed to resend verification code. Please try again."
      )
    } finally {
      setIsRequesting(false)
    }
  }

  return (
    <OnboardingShell
      title={step === "request" ? "Add your email" : "Verify your email"}
      description={
        step === "request"
          ? "Add an email to help secure and recover your account. We'll send a 6-digit verification code."
          : `Enter the 6-digit code sent to ${pendingEmail}. The code expires in 15 minutes.`
      }
      showSocial={false}
    >
      {step === "request" ? (
        <form onSubmit={handleSubmit(handleRequestSubmit)} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="onboarding-email">Email</FieldLabel>
              <Input
                id="onboarding-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
                disabled={isBusy}
                aria-invalid={!!errors.email}
                aria-describedby={
                  errors.email ? "onboarding-email-error" : undefined
                }
                required
                {...register("email")}
              />
              {errors.email && (
                <FieldError
                  id="onboarding-email-error"
                  errors={[errors.email]}
                />
              )}
            </Field>
            <Field>
              <Button
                type="submit"
                disabled={isBusy}
                className="cursor-pointer"
              >
                {isRequesting ? "Sending..." : "Send verification code"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={isBusy}
                className="cursor-pointer text-muted-foreground"
                onClick={handleSkip}
              >
                Skip for now
              </Button>
            </Field>
          </FieldGroup>
        </form>
      ) : (
        <form onSubmit={handleConfirmSubmit}>
          <FieldGroup>
            <div className="flex flex-col items-center gap-3 py-1">
              <InputOTP
                maxLength={6}
                pattern={REGEXP_ONLY_DIGITS}
                value={otp}
                disabled={isBusy}
                onChange={(value) => {
                  setOtp(value)
                  if (confirmError) {
                    setConfirmError(null)
                  }
                }}
                autoFocus
                aria-label="Verification code"
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>

              {confirmError && (
                <FieldError role="alert" className="text-center">
                  {confirmError}
                </FieldError>
              )}

              <div className="flex w-full items-center justify-between text-xs">
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  disabled={isBusy}
                  className="h-auto cursor-pointer px-0 text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setOtp("")
                    setConfirmError(null)
                    setStep("request")
                  }}
                >
                  Change email
                </Button>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto cursor-pointer px-0"
                  disabled={cooldownSeconds > 0 || isBusy}
                  onClick={() => void handleResend()}
                >
                  {isRequesting
                    ? "Sending..."
                    : cooldownSeconds > 0
                      ? `Resend in ${cooldownSeconds}s`
                      : "Resend code"}
                </Button>
              </div>
            </div>

            <Field>
              <Button
                type="submit"
                disabled={otp.length !== 6 || isBusy}
                className="cursor-pointer"
              >
                {isConfirming ? "Verifying..." : "Verify email"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={isBusy}
                className="cursor-pointer text-muted-foreground"
                onClick={handleSkip}
              >
                Skip for now
              </Button>
            </Field>
          </FieldGroup>
        </form>
      )}
    </OnboardingShell>
  )
}
