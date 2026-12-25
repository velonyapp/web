"use client"

import * as React from "react"
import {
  Check,
  Circle,
  KeyRoundIcon,
  MailIcon,
  PencilIcon,
} from "lucide-react"
import { cn } from "cn"
import { useAnimate } from "motion/react"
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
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

const newPasswordSchema = z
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
  })

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Please enter your current password."),
    newPassword: newPasswordSchema,
  })
  .superRefine((values, ctx) => {
    if (
      values.currentPassword.length > 0 &&
      values.newPassword === trimWhitespace(values.currentPassword)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: "New password must be different from your current password.",
      })
    }
  })

const addPasswordSchema = z.object({
  newPassword: newPasswordSchema,
})

const removePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Please enter your current password."),
})

type UsernameFormValues = z.infer<typeof usernameSchema>
type EmailFormValues = { email: string }
type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>
type AddPasswordFormValues = z.infer<typeof addPasswordSchema>
type RemovePasswordFormValues = z.infer<typeof removePasswordSchema>

type SocialProviderId = "apple" | "google" | "meta"

type SocialProvider = {
  id: SocialProviderId
  name: string
  iconPath: string
}

const SOCIAL_PROVIDERS: SocialProvider[] = [
  {
    id: "apple",
    name: "Apple",
    iconPath:
      "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
  },
  {
    id: "google",
    name: "Google",
    iconPath:
      "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
  },
  {
    id: "meta",
    name: "Meta",
    iconPath:
      "M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z",
  },
]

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
  const [hasPassword, setHasPassword] = React.useState(true)
  const [connectedProviders, setConnectedProviders] = React.useState<
    SocialProviderId[]
  >([])

  const [removeAvatarOpen, setRemoveAvatarOpen] = React.useState(false)
  const [pendingUsername, setPendingUsername] = React.useState<string | null>(
    null
  )
  const [emailDialogOpen, setEmailDialogOpen] = React.useState(false)
  const [removeEmailOpen, setRemoveEmailOpen] = React.useState(false)
  const [passwordDialogMode, setPasswordDialogMode] = React.useState<
    "change" | "add" | null
  >(null)
  const [removePasswordOpen, setRemovePasswordOpen] = React.useState(false)
  const [pendingDisconnect, setPendingDisconnect] =
    React.useState<SocialProvider | null>(null)

  const authMethodCount = (hasPassword ? 1 : 0) + connectedProviders.length
  const canRemoveAuthMethod = authMethodCount > 1

  function handleConnectProvider(providerId: SocialProviderId) {
    // UI-only placeholder until wired to the backend OAuth flow.
    setConnectedProviders((prev) =>
      prev.includes(providerId) ? prev : [...prev, providerId]
    )
  }

  function handleDisconnectProvider(providerId: SocialProviderId) {
    // UI-only placeholder until wired to the backend endpoint.
    setConnectedProviders((prev) => prev.filter((id) => id !== providerId))
  }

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
          Manage your account details and sign-in methods.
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

      <Separator />

      <Field>
        <FieldTitle>Password</FieldTitle>
        <FieldDescription>Manage your account password.</FieldDescription>

        <div className="mt-1 overflow-hidden rounded-lg border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3">
            <div className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-foreground">
                <KeyRoundIcon className="size-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-medium leading-none">Password</p>
                <p className="text-xs text-muted-foreground">
                  {hasPassword ? "••••••••••••" : "Not set"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {hasPassword ? (
                <>
                  {canRemoveAuthMethod ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="cursor-pointer"
                      onClick={() => setRemovePasswordOpen(true)}
                    >
                      Remove
                    </Button>
                  ) : (
                    <DisabledAuthMethodButton label="Remove" />
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() => setPasswordDialogMode("change")}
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
                  onClick={() => setPasswordDialogMode("add")}
                >
                  Add
                </Button>
              )}
            </div>
          </div>
        </div>
      </Field>

      <Separator />

      <Field>
        <FieldTitle>Connected accounts</FieldTitle>
        <FieldDescription>
          Connect external accounts to sign in.
        </FieldDescription>

        <div className="mt-1 divide-y divide-border overflow-hidden rounded-lg border bg-card">
          {SOCIAL_PROVIDERS.map((provider) => {
            const isConnected = connectedProviders.includes(provider.id)

            return (
              <div
                key={provider.id}
                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-foreground">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="size-4"
                    >
                      <path d={provider.iconPath} fill="currentColor" />
                    </svg>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium leading-none">
                      {provider.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isConnected ? "Connected" : "Not connected"}
                    </p>
                  </div>
                </div>

                {isConnected ? (
                  canRemoveAuthMethod ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="cursor-pointer"
                      onClick={() => setPendingDisconnect(provider)}
                    >
                      Disconnect
                    </Button>
                  ) : (
                    <DisabledAuthMethodButton label="Disconnect" />
                  )
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() => handleConnectProvider(provider.id)}
                  >
                    Connect
                  </Button>
                )}
              </div>
            )
          })}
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

      <ChangePasswordDialog
        open={passwordDialogMode === "change"}
        onOpenChange={(open) => {
          if (!open) {
            setPasswordDialogMode(null)
          }
        }}
        onPasswordChanged={() => {
          setHasPassword(true)
          setPasswordDialogMode(null)
        }}
      />

      <AddPasswordDialog
        open={passwordDialogMode === "add"}
        onOpenChange={(open) => {
          if (!open) {
            setPasswordDialogMode(null)
          }
        }}
        onPasswordAdded={() => {
          setHasPassword(true)
          setPasswordDialogMode(null)
        }}
      />

      <RemovePasswordDialog
        open={removePasswordOpen}
        onOpenChange={setRemovePasswordOpen}
        onPasswordRemoved={() => {
          setHasPassword(false)
          setRemovePasswordOpen(false)
        }}
      />

      <DisconnectAccountAlertDialog
        provider={pendingDisconnect}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDisconnect(null)
          }
        }}
        onConfirm={() => {
          if (pendingDisconnect) {
            handleDisconnectProvider(pendingDisconnect.id)
          }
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

function PasswordRequirementsList({
  id,
  password,
}: {
  id: string
  password: string
}) {
  const trimmed = trimWhitespace(password)
  const hasWhitespace = /\p{White_Space}/u.test(trimmed)
  const isTooLong = Array.from(trimmed).length > 64

  return (
    <div id={id} className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1 text-xs">
        {passwordRequirements.map(({ label, test }) => {
          const valid = test(trimmed)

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
              <span className="sr-only">{valid ? "Met: " : "Not met: "}</span>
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
  )
}

function ChangePasswordDialog({
  open,
  onOpenChange,
  onPasswordChanged,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPasswordChanged: () => void
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
    },
  })

  const newPassword = useWatch({ control, name: "newPassword" }) ?? ""
  const currentPassword = useWatch({ control, name: "currentPassword" }) ?? ""
  const isSameAsCurrent =
    currentPassword.length > 0 &&
    trimWhitespace(newPassword) === trimWhitespace(currentPassword)

  function handleOpenChange(nextOpen: boolean) {
    reset({ currentPassword: "", newPassword: "" })
    onOpenChange(nextOpen)
  }

  function handleFormSubmit() {
    // UI-only placeholder until wired to the backend endpoint.
    reset({ currentPassword: "", newPassword: "" })
    onPasswordChanged()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
          className="grid gap-4"
        >
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one.
            </DialogDescription>
          </DialogHeader>

          <Field>
            <FieldLabel htmlFor="settings-current-password">
              Current password
            </FieldLabel>
            <Input
              id="settings-current-password"
              type="password"
              autoComplete="current-password"
              autoFocus
              aria-invalid={!!errors.currentPassword}
              aria-describedby={
                errors.currentPassword
                  ? "settings-current-password-error"
                  : undefined
              }
              {...register("currentPassword")}
            />
            {errors.currentPassword && (
              <FieldError
                id="settings-current-password-error"
                errors={[errors.currentPassword]}
              />
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="settings-new-password">New password</FieldLabel>
            <Input
              id="settings-new-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.newPassword}
              aria-describedby="settings-change-password-requirements"
              {...register("newPassword")}
            />
            <PasswordRequirementsList
              id="settings-change-password-requirements"
              password={newPassword}
            />
            {isSameAsCurrent && (
              <FieldError>
                New password must be different from your current password.
              </FieldError>
            )}
          </Field>

          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              className="cursor-pointer"
              disabled={!isValid}
            >
              Change password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AddPasswordDialog({
  open,
  onOpenChange,
  onPasswordAdded,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPasswordAdded: () => void
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<AddPasswordFormValues>({
    resolver: zodResolver(addPasswordSchema),
    mode: "onChange",
    defaultValues: {
      newPassword: "",
    },
  })

  const newPassword = useWatch({ control, name: "newPassword" }) ?? ""

  function handleOpenChange(nextOpen: boolean) {
    reset({ newPassword: "" })
    onOpenChange(nextOpen)
  }

  function handleFormSubmit() {
    // UI-only placeholder until wired to the backend endpoint.
    reset({ newPassword: "" })
    onPasswordAdded()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
          className="grid gap-4"
        >
          <DialogHeader>
            <DialogTitle>Add password</DialogTitle>
            <DialogDescription>
              Create a password to sign in with your username or email.
            </DialogDescription>
          </DialogHeader>

          <Field>
            <FieldLabel htmlFor="settings-add-password">Password</FieldLabel>
            <Input
              id="settings-add-password"
              type="password"
              autoComplete="new-password"
              autoFocus
              aria-invalid={!!errors.newPassword}
              aria-describedby="settings-add-password-requirements"
              {...register("newPassword")}
            />
            <PasswordRequirementsList
              id="settings-add-password-requirements"
              password={newPassword}
            />
          </Field>

          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              className="cursor-pointer"
              disabled={!isValid}
            >
              Add password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function RemovePasswordDialog({
  open,
  onOpenChange,
  onPasswordRemoved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPasswordRemoved: () => void
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<RemovePasswordFormValues>({
    resolver: zodResolver(removePasswordSchema),
    mode: "onChange",
    defaultValues: {
      currentPassword: "",
    },
  })

  function handleOpenChange(nextOpen: boolean) {
    reset({ currentPassword: "" })
    onOpenChange(nextOpen)
  }

  function handleFormSubmit() {
    // UI-only placeholder until wired to the backend endpoint.
    reset({ currentPassword: "" })
    onPasswordRemoved()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
          className="grid gap-4"
        >
          <DialogHeader>
            <DialogTitle>Remove password</DialogTitle>
            <DialogDescription>
              Enter your current password to remove password sign-in from your
              account.
            </DialogDescription>
          </DialogHeader>

          <Field>
            <FieldLabel htmlFor="settings-remove-password">
              Current password
            </FieldLabel>
            <Input
              id="settings-remove-password"
              type="password"
              autoComplete="current-password"
              autoFocus
              aria-invalid={!!errors.currentPassword}
              aria-describedby={
                errors.currentPassword
                  ? "settings-remove-password-error"
                  : undefined
              }
              {...register("currentPassword")}
            />
            {errors.currentPassword && (
              <FieldError
                id="settings-remove-password-error"
                errors={[errors.currentPassword]}
              />
            )}
          </Field>

          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              variant="destructive"
              className="cursor-pointer"
              disabled={!isValid}
            >
              Remove password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DisconnectAccountAlertDialog({
  provider,
  onOpenChange,
  onConfirm,
}: {
  provider: SocialProvider | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  return (
    <AlertDialog open={provider !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Disconnect {provider?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            You will no longer be able to sign in with {provider?.name}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="cursor-pointer">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            className="cursor-pointer"
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            Disconnect
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function DisabledAuthMethodButton({ label }: { label: string }) {
  const [scope, animate] = useAnimate()
  const [open, setOpen] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  function handleClick() {
    void animate(
      scope.current,
      { x: [-5, 5, -3.5, 3.5, -1.5, 0] },
      { duration: 0.28, ease: "easeOut" }
    )

    setOpen(true)

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }

    timerRef.current = window.setTimeout(() => {
      setOpen(false)
      timerRef.current = null
    }, 2500)
  }

  return (
    <Tooltip
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setOpen(false)
        }
      }}
    >
      <TooltipTrigger
        render={
          <Button
            ref={scope}
            type="button"
            variant="ghost"
            size="sm"
            aria-disabled="true"
            className="cursor-pointer opacity-50 hover:bg-transparent active:translate-y-0"
            onClick={handleClick}
          />
        }
      >
        {label}
      </TooltipTrigger>
      <TooltipContent side="top" align="center">
        You need at least one sign-in method.
      </TooltipContent>
    </Tooltip>
  )
}
