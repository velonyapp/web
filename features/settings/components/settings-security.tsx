"use client"

import * as React from "react"
import {
  Check,
  Circle,
  GlobeIcon,
  KeyRoundIcon,
  MonitorIcon,
  SmartphoneIcon,
  TabletIcon,
} from "lucide-react"
import { cn } from "cn"
import { useAnimate } from "motion/react"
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
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAuthentication } from "@/features/settings/hooks/use-authentication"
import { useBatchRevokeSessions } from "@/features/settings/hooks/use-batch-revoke-sessions"
import { useChangePassword } from "@/features/settings/hooks/use-change-password"
import { useRemovePassword } from "@/features/settings/hooks/use-remove-password"
import { useRevokeSession } from "@/features/settings/hooks/use-revoke-session"
import { useSessions } from "@/features/settings/hooks/use-sessions"
import { useSetPassword } from "@/features/settings/hooks/use-set-password"
import { KratosError } from "@/lib/api/errors"
import type { OAuthProvider } from "@/types/authentication"
import type { Session } from "@/types/session"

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

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>
type AddPasswordFormValues = z.infer<typeof addPasswordSchema>
type RemovePasswordFormValues = z.infer<typeof removePasswordSchema>

type SocialProvider = {
  id: OAuthProvider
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

type DeviceType = "desktop" | "mobile" | "tablet" | "unknown"

type ParsedUserAgent = {
  label: string
  deviceType: DeviceType
}

function parseUserAgent(userAgent: string | null): ParsedUserAgent {
  if (!userAgent) {
    return { label: "Unknown session", deviceType: "unknown" }
  }

  let browser: string | null = null
  if (/Edg\//i.test(userAgent)) {
    browser = "Edge"
  } else if (/OPR\/|Opera/i.test(userAgent)) {
    browser = "Opera"
  } else if (/Firefox\/|FxiOS\//i.test(userAgent)) {
    browser = "Firefox"
  } else if (/Chrome\/|CriOS\//i.test(userAgent)) {
    browser = "Chrome"
  } else if (/Safari\//i.test(userAgent)) {
    browser = "Safari"
  }

  let os: string | null = null
  let deviceType: DeviceType = "unknown"

  if (/iPhone/i.test(userAgent)) {
    os = "iOS"
    deviceType = "mobile"
  } else if (/iPad/i.test(userAgent)) {
    os = "iPadOS"
    deviceType = "tablet"
  } else if (/Android/i.test(userAgent)) {
    os = "Android"
    deviceType = /Mobile/i.test(userAgent) ? "mobile" : "tablet"
  } else if (/Windows/i.test(userAgent)) {
    os = "Windows"
    deviceType = "desktop"
  } else if (/Macintosh|Mac OS X/i.test(userAgent)) {
    os = "macOS"
    deviceType = "desktop"
  } else if (/Linux/i.test(userAgent)) {
    os = "Linux"
    deviceType = "desktop"
  }

  if (browser && os) {
    return { label: `${browser} on ${os}`, deviceType }
  }
  if (browser) {
    return { label: browser, deviceType }
  }
  if (os) {
    return { label: os, deviceType }
  }

  return { label: "Unknown session", deviceType: "unknown" }
}

const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
})

const shortDateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatLastActive(date: Date, isCurrent: boolean): string {
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000)
  const absSeconds = Math.abs(diffSeconds)

  if (isCurrent && absSeconds < 60) {
    return "Active now"
  }
  if (absSeconds < 60) {
    return "Active just now"
  }
  if (absSeconds < 3600) {
    return `Active ${relativeTimeFormatter.format(Math.round(diffSeconds / 60), "minute")}`
  }
  if (absSeconds < 86400) {
    return `Active ${relativeTimeFormatter.format(Math.round(diffSeconds / 3600), "hour")}`
  }
  if (absSeconds < 86400 * 30) {
    return `Active ${relativeTimeFormatter.format(Math.round(diffSeconds / 86400), "day")}`
  }

  return `Last active ${shortDateFormatter.format(date)}`
}

function SessionDeviceIcon({ deviceType }: { deviceType: DeviceType }) {
  switch (deviceType) {
    case "mobile":
      return <SmartphoneIcon className="size-4" />
    case "tablet":
      return <TabletIcon className="size-4" />
    case "desktop":
      return <MonitorIcon className="size-4" />
    default:
      return <GlobeIcon className="size-4" />
  }
}

export function SettingsSecurity() {
  const authenticationQuery = useAuthentication()
  const sessionsQuery = useSessions()
  const revokeSessionMutation = useRevokeSession()
  const batchRevokeSessionsMutation = useBatchRevokeSessions()

  const [passwordDialogMode, setPasswordDialogMode] = React.useState<
    "change" | "add" | null
  >(null)
  const [removePasswordOpen, setRemovePasswordOpen] = React.useState(false)
  const [pendingDisconnect, setPendingDisconnect] =
    React.useState<SocialProvider | null>(null)

  const [pendingRevokeSession, setPendingRevokeSession] =
    React.useState<Session | null>(null)
  const [revokeAllOpen, setRevokeAllOpen] = React.useState(false)

  const hasPassword = authenticationQuery.data?.passwordSet ?? false
  const connectedProviders = React.useMemo(
    () => authenticationQuery.data?.oauthProviders ?? [],
    [authenticationQuery.data?.oauthProviders]
  )

  const authMethodCount = (hasPassword ? 1 : 0) + connectedProviders.length
  const canRemoveAuthMethod = authMethodCount > 1

  function handleConnectProvider(providerId: OAuthProvider) {
    // UI-only placeholder until wired to the backend OAuth flow.
    void providerId
  }

  function handleDisconnectProvider(providerId: OAuthProvider) {
    // UI-only placeholder until wired to the backend endpoint.
    void providerId
  }

  const sessions = React.useMemo(
    () => sessionsQuery.data ?? [],
    [sessionsQuery.data]
  )

  const currentSession = sessions.find((session) => session.current) ?? null
  const otherSessions = React.useMemo(
    () =>
      sessions
        .filter((session) => !session.current)
        .sort(
          (a, b) =>
            b.lastActiveTime.getTime() - a.lastActiveTime.getTime() ||
            b.createTime.getTime() - a.createTime.getTime()
        ),
    [sessions]
  )

  async function handleRevokeAll() {
    const ids = otherSessions.map((session) => session.id)
    if (ids.length === 0) {
      return
    }
    await batchRevokeSessionsMutation.mutateAsync(ids)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Security</h1>
        <p className="text-sm text-muted-foreground">
          Manage your sign-in methods and active sessions.
        </p>
      </div>

      <Separator />

      <Field>
        <FieldTitle>Password</FieldTitle>
        <FieldDescription>Manage your account password.</FieldDescription>

        {authenticationQuery.isPending ? (
          <div className="mt-1 overflow-hidden rounded-lg border bg-card">
            <div className="flex items-center justify-between gap-3 px-3.5 py-3">
              <div className="flex items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-foreground">
                  <KeyRoundIcon className="size-4" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-medium leading-none">Password</p>
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </div>
          </div>
        ) : authenticationQuery.isError ? (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-3.5 py-3">
            <FieldError role="alert">
              {authenticationQuery.error instanceof Error
                ? authenticationQuery.error.message
                : "Failed to load sign-in methods."}
            </FieldError>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="cursor-pointer"
              onClick={() => void authenticationQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : (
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
        )}
      </Field>

      <Separator />

      <Field>
        <FieldTitle>Connected accounts</FieldTitle>
        <FieldDescription>
          Connect external accounts to sign in.
        </FieldDescription>

        {authenticationQuery.isPending ? (
          <div className="mt-1 divide-y divide-border overflow-hidden rounded-lg border bg-card">
            {SOCIAL_PROVIDERS.map((provider) => (
              <div
                key={provider.id}
                className="flex items-center justify-between gap-3 px-3.5 py-3"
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
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium leading-none">
                      {provider.name}
                    </p>
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : authenticationQuery.isError ? (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-3.5 py-3">
            <FieldError role="alert">
              {authenticationQuery.error instanceof Error
                ? authenticationQuery.error.message
                : "Failed to load connected accounts."}
            </FieldError>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="cursor-pointer"
              onClick={() => void authenticationQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : (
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
        )}
      </Field>

      <Separator />

      <Field>
        <FieldTitle>Active sessions</FieldTitle>
        <FieldDescription>
          Manage sessions currently signed in to your account.
        </FieldDescription>

        {sessionsQuery.isPending ? (
          <div className="mt-1 overflow-hidden rounded-lg border bg-card">
            <div className="flex min-h-9 items-center justify-between gap-2 border-b bg-muted/30 px-3.5 py-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Current session
              </p>
            </div>
            <div className="flex items-center gap-3 px-3.5 py-3">
              <Skeleton className="size-8 shrink-0 rounded-md" />
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-3 w-52" />
              </div>
            </div>
          </div>
        ) : sessionsQuery.isError ? (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-3.5 py-3">
            <FieldError role="alert">
              {sessionsQuery.error instanceof Error
                ? sessionsQuery.error.message
                : "Failed to load active sessions."}
            </FieldError>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="cursor-pointer"
              onClick={() => void sessionsQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : (
          <div className="mt-1 space-y-4">
            {currentSession && (
              <div className="overflow-hidden rounded-lg border bg-card">
                <div className="flex min-h-9 items-center justify-between gap-2 border-b bg-muted/30 px-3.5 py-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Current session
                  </p>
                </div>
                <SessionRow session={currentSession} />
              </div>
            )}

            {otherSessions.length > 0 ? (
              <div className="overflow-hidden rounded-lg border bg-card">
                <div className="flex min-h-9 items-center justify-between gap-2 border-b bg-muted/30 px-3.5 py-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Other sessions
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 cursor-pointer px-2 text-xs text-destructive hover:text-destructive"
                    onClick={() => setRevokeAllOpen(true)}
                  >
                    Revoke all
                  </Button>
                </div>

                <div className="divide-y divide-border">
                  {otherSessions.map((session) => (
                    <SessionRow
                      key={session.id}
                      session={session}
                      onRevoke={() => setPendingRevokeSession(session)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                {currentSession
                  ? "No other active sessions."
                  : "No active sessions found."}
              </p>
            )}
          </div>
        )}
      </Field>

      <ChangePasswordDialog
        open={passwordDialogMode === "change"}
        onOpenChange={(open) => {
          if (!open) {
            setPasswordDialogMode(null)
          }
        }}
      />

      <AddPasswordDialog
        open={passwordDialogMode === "add"}
        onOpenChange={(open) => {
          if (!open) {
            setPasswordDialogMode(null)
          }
        }}
      />

      <RemovePasswordDialog
        open={removePasswordOpen}
        onOpenChange={setRemovePasswordOpen}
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

      <RevokeSessionAlertDialog
        session={pendingRevokeSession}
        isPending={revokeSessionMutation.isPending}
        onOpenChange={(open) => {
          if (!open && !revokeSessionMutation.isPending) {
            setPendingRevokeSession(null)
          }
        }}
        onConfirm={async (session) => {
          await revokeSessionMutation.mutateAsync(session.id)
        }}
      />

      <RevokeAllSessionsAlertDialog
        open={revokeAllOpen}
        otherSessionCount={otherSessions.length}
        isPending={batchRevokeSessionsMutation.isPending}
        onOpenChange={(open) => {
          if (!open && !batchRevokeSessionsMutation.isPending) {
            setRevokeAllOpen(false)
          }
        }}
        onConfirm={handleRevokeAll}
      />
    </div>
  )
}

function SessionRow({
  session,
  onRevoke,
}: {
  session: Session
  onRevoke?: () => void
}) {
  const { label, deviceType } = parseUserAgent(session.userAgent)
  const metadataParts = [
    session.ipAddress,
    formatLastActive(session.lastActiveTime, session.current),
    `Signed in ${shortDateFormatter.format(session.createTime)}`,
  ].filter(Boolean)

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3"
      title={session.userAgent ?? undefined}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-foreground">
          <SessionDeviceIcon deviceType={deviceType} />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-sm font-medium leading-none">{label}</p>
          <p className="truncate text-xs text-muted-foreground">
            {metadataParts.join(" · ")}
          </p>
        </div>
      </div>

      {onRevoke && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="cursor-pointer"
          onClick={onRevoke}
        >
          Revoke
        </Button>
      )}
    </div>
  )
}

function RevokeSessionAlertDialog({
  session,
  isPending,
  onOpenChange,
  onConfirm,
}: {
  session: Session | null
  isPending: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (session: Session) => Promise<void>
}) {
  const [error, setError] = React.useState<string | null>(null)
  const parsed = session ? parseUserAgent(session.userAgent) : null

  function handleOpenChange(nextOpen: boolean) {
    if (isPending && !nextOpen) {
      return
    }
    setError(null)
    onOpenChange(nextOpen)
  }

  async function handleConfirm() {
    if (!session) {
      return
    }

    setError(null)
    try {
      await onConfirm(session)
      onOpenChange(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to revoke session. Please try again."
      )
    }
  }

  return (
    <AlertDialog open={session !== null} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke session?</AlertDialogTitle>
          <AlertDialogDescription>
            The session on {parsed?.label}
            {session?.ipAddress ? ` (${session.ipAddress})` : ""} will be
            revoked.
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
            {isPending ? "Revoking..." : "Revoke"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function RevokeAllSessionsAlertDialog({
  open,
  otherSessionCount,
  isPending,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  otherSessionCount: number
  isPending: boolean
  onOpenChange: (open: boolean) => void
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
          : "Failed to revoke sessions. Please try again."
      )
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke all other sessions?</AlertDialogTitle>
          <AlertDialogDescription>
            Your current session will stay active. {otherSessionCount} other{" "}
            {otherSessionCount === 1 ? "session" : "sessions"} will be revoked.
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
            {isPending ? "Revoking..." : "Revoke all"}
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
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const changePasswordMutation = useChangePassword()

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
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
    if (changePasswordMutation.isPending && !nextOpen) {
      return
    }
    reset({ currentPassword: "", newPassword: "" })
    onOpenChange(nextOpen)
  }

  async function handleFormSubmit(values: ChangePasswordFormValues) {
    clearErrors("root")

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      reset({ currentPassword: "", newPassword: "" })
      onOpenChange(false)
    } catch (error) {
      if (error instanceof KratosError) {
        if (error.reason === "CURRENT_PASSWORD_INVALID") {
          setError("currentPassword", {
            type: "server",
            message: "Current password is incorrect.",
          })
          return
        }

        if (error.reason === "PASSWORD_INVALID") {
          setError("newPassword", {
            type: "server",
            message: "Password does not meet the requirements.",
          })
          return
        }
      }

      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to change password. Please try again.",
      })
    }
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
              disabled={changePasswordMutation.isPending}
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
            <FieldLabel htmlFor="settings-new-password">
              New password
            </FieldLabel>
            <Input
              id="settings-new-password"
              type="password"
              autoComplete="new-password"
              disabled={changePasswordMutation.isPending}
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

          {errors.root && (
            <FieldError role="alert">{errors.root.message}</FieldError>
          )}

          <DialogFooter>
            <DialogClose
              disabled={changePasswordMutation.isPending}
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={changePasswordMutation.isPending}
                  className="cursor-pointer"
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              className="cursor-pointer"
              disabled={!isValid || changePasswordMutation.isPending}
            >
              {changePasswordMutation.isPending
                ? "Changing..."
                : "Change password"}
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
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const setPasswordMutation = useSetPassword()

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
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
    if (setPasswordMutation.isPending && !nextOpen) {
      return
    }
    reset({ newPassword: "" })
    onOpenChange(nextOpen)
  }

  async function handleFormSubmit(values: AddPasswordFormValues) {
    clearErrors("root")

    try {
      await setPasswordMutation.mutateAsync(values.newPassword)
      reset({ newPassword: "" })
      onOpenChange(false)
    } catch (error) {
      if (
        error instanceof KratosError &&
        error.reason === "PASSWORD_INVALID"
      ) {
        setError("newPassword", {
          type: "server",
          message: "Password does not meet the requirements.",
        })
        return
      }

      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to add password. Please try again.",
      })
    }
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
              disabled={setPasswordMutation.isPending}
              aria-invalid={!!errors.newPassword}
              aria-describedby="settings-add-password-requirements"
              {...register("newPassword")}
            />
            <PasswordRequirementsList
              id="settings-add-password-requirements"
              password={newPassword}
            />
          </Field>

          {errors.root && (
            <FieldError role="alert">{errors.root.message}</FieldError>
          )}

          <DialogFooter>
            <DialogClose
              disabled={setPasswordMutation.isPending}
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={setPasswordMutation.isPending}
                  className="cursor-pointer"
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              className="cursor-pointer"
              disabled={!isValid || setPasswordMutation.isPending}
            >
              {setPasswordMutation.isPending ? "Adding..." : "Add password"}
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
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const removePasswordMutation = useRemovePassword()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isValid },
  } = useForm<RemovePasswordFormValues>({
    resolver: zodResolver(removePasswordSchema),
    mode: "onChange",
    defaultValues: {
      currentPassword: "",
    },
  })

  function handleOpenChange(nextOpen: boolean) {
    if (removePasswordMutation.isPending && !nextOpen) {
      return
    }
    reset({ currentPassword: "" })
    onOpenChange(nextOpen)
  }

  async function handleFormSubmit(values: RemovePasswordFormValues) {
    clearErrors("root")

    try {
      await removePasswordMutation.mutateAsync(values.currentPassword)
      reset({ currentPassword: "" })
      onOpenChange(false)
    } catch (error) {
      if (error instanceof KratosError) {
        if (error.reason === "CURRENT_PASSWORD_INVALID") {
          setError("currentPassword", {
            type: "server",
            message: "Current password is incorrect.",
          })
          return
        }

        if (error.reason === "CANNOT_REMOVE_LAST_AUTH_STRATEGY") {
          setError("root", {
            message: "You need at least one sign-in method.",
          })
          return
        }
      }

      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to remove password. Please try again.",
      })
    }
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
              disabled={removePasswordMutation.isPending}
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

          {errors.root && (
            <FieldError role="alert">{errors.root.message}</FieldError>
          )}

          <DialogFooter>
            <DialogClose
              disabled={removePasswordMutation.isPending}
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={removePasswordMutation.isPending}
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
              disabled={!isValid || removePasswordMutation.isPending}
            >
              {removePasswordMutation.isPending
                ? "Removing..."
                : "Remove password"}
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
