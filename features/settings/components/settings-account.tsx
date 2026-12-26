"use client"

import * as React from "react"
import { MailIcon, PencilIcon } from "lucide-react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { ConversationUserAvatar } from "@/features/conversations/components/conversation-user-avatar"
import { useChangeUsername } from "@/features/settings/hooks/use-change-username"
import { useConfirmEmailChange } from "@/features/settings/hooks/use-confirm-email-change"
import { useRemoveAvatar } from "@/features/settings/hooks/use-remove-avatar"
import { useRemoveEmail } from "@/features/settings/hooks/use-remove-email"
import { useRequestEmailChange } from "@/features/settings/hooks/use-request-email-change"
import { useUploadAvatar } from "@/features/settings/hooks/use-upload-avatar"
import { useMe } from "@/hooks/use-me"
import { KratosError } from "@/lib/api/errors"

const ALLOWED_AVATAR_TYPES = new Set(["image/png", "image/jpeg", "image/webp"])
const MAX_AVATAR_BYTES = 5 * 1024 * 1024

function trimWhitespace(value: string) {
  return value.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "")
}

const usernameSchema = z.object({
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
})

function createEmailSchema(currentEmail: string | null) {
  return z.object({
    email: z
      .string()
      .transform(trimWhitespace)
      .pipe(z.email("Please enter a valid email address."))
      .superRefine((value, ctx) => {
        if (
          currentEmail &&
          value.toLowerCase() === currentEmail.toLowerCase()
        ) {
          ctx.addIssue({
            code: "custom",
            message: "This is already your current email address.",
          })
        }
      }),
  })
}

type UsernameFormValues = z.infer<typeof usernameSchema>
type EmailFormValues = { email: string }

export function SettingsAccount() {
  const { data: me } = useMe()
  const changeUsernameMutation = useChangeUsername()
  const uploadAvatarMutation = useUploadAvatar()
  const removeAvatarMutation = useRemoveAvatar()
  const removeEmailMutation = useRemoveEmail()

  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const objectUrlRef = React.useRef<string | null>(null)
  const [avatarPreviewUrl, setAvatarPreviewUrl] = React.useState<string | null>(
    null
  )
  const [avatarError, setAvatarError] = React.useState<string | null>(null)

  const [removeAvatarOpen, setRemoveAvatarOpen] = React.useState(false)
  const [pendingUsername, setPendingUsername] = React.useState<string | null>(
    null
  )
  const [emailDialogOpen, setEmailDialogOpen] = React.useState(false)
  const [removeEmailOpen, setRemoveEmailOpen] = React.useState(false)

  React.useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
        objectUrlRef.current = null
      }
    }
  }, [])

  const effectiveAvatarUrl = avatarPreviewUrl ?? me.avatarUrl
  const isAvatarBusy =
    uploadAvatarMutation.isPending || removeAvatarMutation.isPending

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) {
      return
    }

    setAvatarError(null)

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setAvatarError("Avatar must be a PNG, JPEG, or WebP image.")
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Avatar must be 5 MB or smaller.")
      return
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }

    const nextUrl = URL.createObjectURL(file)
    objectUrlRef.current = nextUrl
    setAvatarPreviewUrl(nextUrl)

    try {
      await uploadAvatarMutation.mutateAsync(file)
    } catch (error) {
      if (error instanceof KratosError) {
        if (error.code === 429) {
          setAvatarError(
            "Please wait a few seconds before uploading another avatar."
          )
        } else if (error.code === 413) {
          setAvatarError("Avatar must be 5 MB or smaller.")
        } else {
          setAvatarError(error.message)
        }
      } else {
        setAvatarError(
          error instanceof Error
            ? error.message
            : "Failed to upload avatar. Please try again."
        )
      }
    } finally {
      if (objectUrlRef.current === nextUrl) {
        URL.revokeObjectURL(nextUrl)
        objectUrlRef.current = null
      }
      setAvatarPreviewUrl((current) => (current === nextUrl ? null : current))
    }
  }

  async function handleRemoveAvatar() {
    setAvatarError(null)
    await removeAvatarMutation.mutateAsync()
  }

  function openFilePicker() {
    if (isAvatarBusy) {
      return
    }
    fileInputRef.current?.click()
  }

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isDirty, isValid },
  } = useForm<UsernameFormValues>({
    resolver: zodResolver(usernameSchema),
    mode: "onChange",
    defaultValues: {
      username: me.username,
    },
  })

  const watchedUsername = useWatch({ control, name: "username" })
  const hasUsernameChanged =
    trimWhitespace(watchedUsername ?? "") !== me.username

  function handleUsernameSubmit(values: UsernameFormValues) {
    if (values.username === me.username) {
      return
    }

    setPendingUsername(values.username)
  }

  async function handleConfirmUsername() {
    if (!pendingUsername) {
      return
    }

    clearErrors("username")

    try {
      const updated =
        await changeUsernameMutation.mutateAsync(pendingUsername)
      reset({ username: updated.username })
      setPendingUsername(null)
    } catch (error) {
      setPendingUsername(null)

      if (error instanceof KratosError) {
        if (error.reason === "USERNAME_ALREADY_EXISTS") {
          setError("username", {
            type: "server",
            message: "Username already exists.",
          })
          return
        }

        if (error.reason === "USERNAME_INVALID") {
          setError("username", {
            type: "server",
            message:
              "Username must be 3–31 characters and contain only letters, numbers, and underscores.",
          })
          return
        }

        if (error.code === 429) {
          setError("username", {
            type: "server",
            message: "You can only change your username once every 7 days.",
          })
          return
        }
      }

      setError("username", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "Failed to change username. Please try again.",
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Account</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account details.
        </p>
      </div>

      <Separator />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_auto] md:items-start md:gap-10">
        <form
          onSubmit={handleSubmit(handleUsernameSubmit)}
          noValidate
          className="order-2 space-y-4 md:order-1"
        >
          <Field>
            <FieldLabel htmlFor="settings-username">Username</FieldLabel>
            <Input
              id="settings-username"
              type="text"
              autoComplete="username"
              aria-invalid={!!errors.username}
              aria-describedby={
                errors.username
                  ? "settings-username-error"
                  : "settings-username-desc"
              }
              {...register("username")}
            />
            <FieldDescription id="settings-username-desc">
              3–31 characters. Letters, numbers, and underscores only. You can
              change your username once every 7 days.
            </FieldDescription>
            {errors.username && (
              <FieldError
                id="settings-username-error"
                errors={[errors.username]}
              />
            )}
          </Field>

          <div>
            <Button
              type="submit"
              size="sm"
              className="cursor-pointer"
              disabled={
                !isDirty ||
                !isValid ||
                !hasUsernameChanged ||
                changeUsernameMutation.isPending
              }
            >
              {changeUsernameMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>

        <div className="order-1 flex flex-col items-start gap-2 md:order-2 md:items-end md:pt-5">
          <div className="relative w-fit">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              disabled={isAvatarBusy}
              onChange={handleFileChange}
            />
            <ConversationUserAvatar
              user={{ ...me, avatarUrl: effectiveAvatarUrl }}
              size="3xl"
            />
            {uploadAvatarMutation.isPending && (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/60">
                <Spinner className="size-5" />
              </div>
            )}

            <div className="absolute right-0 bottom-0">
              {effectiveAvatarUrl ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    disabled={isAvatarBusy}
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={isAvatarBusy}
                        className="size-7 cursor-pointer rounded-full bg-background shadow-sm"
                      />
                    }
                  >
                    <PencilIcon />
                    <span className="sr-only">Edit avatar</span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem
                      className="cursor-pointer"
                      disabled={isAvatarBusy}
                      onClick={openFilePicker}
                    >
                      Upload avatar
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      className="cursor-pointer"
                      disabled={isAvatarBusy}
                      onClick={() => setRemoveAvatarOpen(true)}
                    >
                      Remove avatar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={isAvatarBusy}
                  className="size-7 cursor-pointer rounded-full bg-background shadow-sm"
                  onClick={openFilePicker}
                >
                  <PencilIcon />
                  <span className="sr-only">Edit avatar</span>
                </Button>
              )}
            </div>
          </div>
          {avatarError && (
            <FieldError
              role="alert"
              className="max-w-44 text-left md:text-right"
            >
              {avatarError}
            </FieldError>
          )}
        </div>
      </div>

      <Separator />

      <Field>
        <FieldTitle>Email</FieldTitle>
        <FieldDescription>
          The email address associated with your account.
        </FieldDescription>

        <div className="mt-1 overflow-hidden rounded-lg border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-foreground">
                <MailIcon className="size-4" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium leading-none">Email</p>
                <p className="truncate text-xs text-muted-foreground">
                  {me.email ?? "Not set"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {me.email ? (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() => setRemoveEmailOpen(true)}
                  >
                    Remove
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() => setEmailDialogOpen(true)}
                  >
                    Change
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="cursor-pointer"
                  onClick={() => setEmailDialogOpen(true)}
                >
                  Add
                </Button>
              )}
            </div>
          </div>
        </div>
      </Field>

      <RemoveAvatarAlertDialog
        open={removeAvatarOpen}
        onOpenChange={setRemoveAvatarOpen}
        isPending={removeAvatarMutation.isPending}
        onConfirm={handleRemoveAvatar}
      />

      <ConfirmUsernameAlertDialog
        pendingUsername={pendingUsername}
        isPending={changeUsernameMutation.isPending}
        onOpenChange={(open) => {
          if (!open && !changeUsernameMutation.isPending) {
            setPendingUsername(null)
          }
        }}
        onConfirm={handleConfirmUsername}
      />

      <EmailChangeDialog
        open={emailDialogOpen}
        onOpenChange={setEmailDialogOpen}
        currentEmail={me.email}
      />

      <RemoveEmailAlertDialog
        open={removeEmailOpen}
        onOpenChange={setRemoveEmailOpen}
        currentEmail={me.email}
        isPending={removeEmailMutation.isPending}
        onConfirm={async () => {
          await removeEmailMutation.mutateAsync()
        }}
      />
    </div>
  )
}

function RemoveAvatarAlertDialog({
  open,
  onOpenChange,
  isPending,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  isPending: boolean
  onConfirm: () => Promise<void>
}) {
  const [error, setError] = React.useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    if (isPending && !nextOpen) {
      return
    }
    setError(null)
    onOpenChange(nextOpen)
  }

  async function handleConfirm() {
    setError(null)
    try {
      await onConfirm()
      onOpenChange(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove avatar. Please try again."
      )
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove avatar?</AlertDialogTitle>
          <AlertDialogDescription>
            Your account will revert to the default avatar.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <FieldError role="alert">{error}</FieldError>}
        <AlertDialogFooter>
          <AlertDialogCancel className="cursor-pointer" disabled={isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            className="cursor-pointer"
            disabled={isPending}
            onClick={() => void handleConfirm()}
          >
            {isPending ? "Removing..." : "Remove"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function ConfirmUsernameAlertDialog({
  pendingUsername,
  isPending,
  onOpenChange,
  onConfirm,
}: {
  pendingUsername: string | null
  isPending: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => Promise<void>
}) {
  return (
    <AlertDialog open={pendingUsername !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Change username?</AlertDialogTitle>
          <AlertDialogDescription>
            Your username will be updated to {pendingUsername}. You won&apos;t
            be able to change it again for 7 days.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="cursor-pointer" disabled={isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="cursor-pointer"
            disabled={isPending}
            onClick={() => void onConfirm()}
          >
            {isPending ? "Changing..." : "Change username"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function EmailChangeDialog({
  open,
  onOpenChange,
  currentEmail,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentEmail: string | null
}) {
  const requestEmailChangeMutation = useRequestEmailChange()
  const confirmEmailChangeMutation = useConfirmEmailChange()

  const [step, setStep] = React.useState<"request" | "confirm">("request")
  const [pendingEmail, setPendingEmail] = React.useState("")
  const [otp, setOtp] = React.useState("")
  const [confirmError, setConfirmError] = React.useState<string | null>(null)
  const [cooldownSeconds, setCooldownSeconds] = React.useState(0)

  const emailSchema = React.useMemo(
    () => createEmailSchema(currentEmail),
    [currentEmail]
  )

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isValid },
  } = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
    },
  })

  const isBusy =
    requestEmailChangeMutation.isPending || confirmEmailChangeMutation.isPending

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

  function resetDialogState() {
    setStep("request")
    setPendingEmail("")
    setOtp("")
    setConfirmError(null)
    setCooldownSeconds(0)
    reset({ email: "" })
  }

  function handleOpenChange(nextOpen: boolean) {
    if (isBusy && !nextOpen) {
      return
    }
    resetDialogState()
    onOpenChange(nextOpen)
  }

  async function handleRequestSubmit(values: EmailFormValues) {
    clearErrors("email")

    try {
      await requestEmailChangeMutation.mutateAsync(values.email)
      setPendingEmail(values.email)
      setOtp("")
      setConfirmError(null)
      setCooldownSeconds(60)
      setStep("confirm")
    } catch (error) {
      if (error instanceof KratosError) {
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
    }
  }

  async function handleConfirmSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (otp.length !== 6 || isBusy) {
      return
    }

    setConfirmError(null)

    try {
      await confirmEmailChangeMutation.mutateAsync(otp)
      resetDialogState()
      onOpenChange(false)
    } catch (error) {
      if (error instanceof KratosError) {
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
            "No pending email change found. Please request a new code."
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
    }
  }

  async function handleResend() {
    if (cooldownSeconds > 0 || isBusy || !pendingEmail) {
      return
    }

    setConfirmError(null)

    try {
      await requestEmailChangeMutation.mutateAsync(pendingEmail)
      setOtp("")
      setCooldownSeconds(60)
    } catch (error) {
      if (error instanceof KratosError && error.code === 429) {
        setConfirmError(
          "Please wait before requesting another verification code."
        )
        return
      }

      setConfirmError(
        error instanceof Error
          ? error.message
          : "Failed to resend verification code. Please try again."
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        {step === "request" ? (
          <form
            onSubmit={handleSubmit(handleRequestSubmit)}
            noValidate
            className="grid gap-4"
          >
            <DialogHeader>
              <DialogTitle>
                {currentEmail ? "Change email" : "Add email"}
              </DialogTitle>
              <DialogDescription>
                {currentEmail
                  ? "We'll send a 6-digit verification code to your new email address."
                  : "We'll send a 6-digit verification code to this email address."}
              </DialogDescription>
            </DialogHeader>

            <Field>
              <FieldLabel htmlFor="settings-new-email">
                {currentEmail ? "New email" : "Email"}
              </FieldLabel>
              <Input
                id="settings-new-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
                disabled={requestEmailChangeMutation.isPending}
                aria-invalid={!!errors.email}
                aria-describedby={
                  errors.email ? "settings-new-email-error" : undefined
                }
                {...register("email")}
              />
              {errors.email && (
                <FieldError
                  id="settings-new-email-error"
                  errors={[errors.email]}
                />
              )}
            </Field>

            <DialogFooter>
              <DialogClose
                disabled={requestEmailChangeMutation.isPending}
                render={
                  <Button
                    type="button"
                    variant="outline"
                    disabled={requestEmailChangeMutation.isPending}
                    className="cursor-pointer"
                  />
                }
              >
                Cancel
              </DialogClose>
              <Button
                type="submit"
                className="cursor-pointer"
                disabled={!isValid || requestEmailChangeMutation.isPending}
              >
                {requestEmailChangeMutation.isPending
                  ? "Sending..."
                  : "Send code"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <form onSubmit={handleConfirmSubmit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Verify your email</DialogTitle>
              <DialogDescription>
                Enter the 6-digit code sent to {pendingEmail}. The code expires
                in 15 minutes.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col items-center gap-3 py-2">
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
                  {requestEmailChangeMutation.isPending
                    ? "Sending..."
                    : cooldownSeconds > 0
                      ? `Resend in ${cooldownSeconds}s`
                      : "Resend code"}
                </Button>
              </div>
            </div>

            <DialogFooter>
              <DialogClose
                disabled={isBusy}
                render={
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    className="cursor-pointer"
                  />
                }
              >
                Cancel
              </DialogClose>
              <Button
                type="submit"
                className="cursor-pointer"
                disabled={otp.length !== 6 || isBusy}
              >
                {confirmEmailChangeMutation.isPending
                  ? "Verifying..."
                  : "Verify email"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

function RemoveEmailAlertDialog({
  open,
  onOpenChange,
  currentEmail,
  isPending,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentEmail: string | null
  isPending: boolean
  onConfirm: () => Promise<void>
}) {
  const [error, setError] = React.useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    if (isPending && !nextOpen) {
      return
    }
    setError(null)
    onOpenChange(nextOpen)
  }

  async function handleConfirm() {
    setError(null)
    try {
      await onConfirm()
      onOpenChange(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove email. Please try again."
      )
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove email?</AlertDialogTitle>
          <AlertDialogDescription>
            You will no longer be able to sign in with {currentEmail}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <FieldError role="alert">{error}</FieldError>}
        <AlertDialogFooter>
          <AlertDialogCancel className="cursor-pointer" disabled={isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            className="cursor-pointer"
            disabled={isPending}
            onClick={() => void handleConfirm()}
          >
            {isPending ? "Removing..." : "Remove"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
