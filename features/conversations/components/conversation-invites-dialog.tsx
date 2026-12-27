"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Check,
  Clock,
  Copy,
  Link2,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  useConversationInvites,
  type ConversationInviteStatusFilter,
} from "@/features/conversations/hooks/use-conversation-invites"
import { useCreateConversationInvite } from "@/features/conversations/hooks/use-create-conversation-invite"
import { useDeleteConversationInvite } from "@/features/conversations/hooks/use-delete-conversation-invite"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"
import { useUsers } from "@/features/conversations/hooks/use-users"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { buildInvitePath, buildInviteUrl } from "@/lib/invites"
import type { ConversationInvite } from "@/types/conversation-invite"

const EXPIRY_PRESETS = [
  { label: "30m", fullLabel: "30 minutes", value: "30m", seconds: 30 * 60 },
  { label: "1h", fullLabel: "1 hour", value: "1h", seconds: 60 * 60 },
  { label: "6h", fullLabel: "6 hours", value: "6h", seconds: 6 * 60 * 60 },
  { label: "1d", fullLabel: "1 day", value: "1d", seconds: 24 * 60 * 60 },
  { label: "7d", fullLabel: "7 days", value: "7d", seconds: 7 * 24 * 60 * 60 },
  { label: "30d", fullLabel: "30 days", value: "30d", seconds: 30 * 24 * 60 * 60 },
  { label: "Never", fullLabel: null, value: "never", seconds: undefined },
  { label: "Custom", fullLabel: null, value: "custom", seconds: undefined },
] as const

const EXPIRY_MODES = [
  "30m",
  "1h",
  "6h",
  "1d",
  "7d",
  "30d",
  "never",
  "custom",
] as const

const EXPIRY_FULL_LABELS = Object.fromEntries(
  EXPIRY_PRESETS.filter((preset) => preset.fullLabel !== null).map((preset) => [
    preset.value,
    preset.fullLabel,
  ])
) as Record<string, string>

const CUSTOM_EXPIRY_UNITS = [
  {
    label: "Minutes",
    singular: "minute",
    plural: "minutes",
    value: "minutes",
    seconds: 60,
  },
  {
    label: "Hours",
    singular: "hour",
    plural: "hours",
    value: "hours",
    seconds: 60 * 60,
  },
  {
    label: "Days",
    singular: "day",
    plural: "days",
    value: "days",
    seconds: 24 * 60 * 60,
  },
] as const

const CUSTOM_EXPIRY_UNIT_VALUES = ["minutes", "hours", "days"] as const

type CustomExpiryUnit = (typeof CUSTOM_EXPIRY_UNIT_VALUES)[number]

const CUSTOM_EXPIRY_UNIT_LABELS: Record<CustomExpiryUnit, string> =
  Object.fromEntries(
    CUSTOM_EXPIRY_UNITS.map((unit) => [unit.value, unit.label])
  ) as Record<CustomExpiryUnit, string>

const MAX_CUSTOM_TTL_SECONDS = 3650 * 24 * 60 * 60

const MAX_USE_PRESETS = [
  { label: "1", value: "1" },
  { label: "5", value: "5" },
  { label: "10", value: "10" },
  { label: "25", value: "25" },
  { label: "100", value: "100" },
  { label: "Unlimited", value: "unlimited" },
  { label: "Custom", value: "custom" },
] as const

const MAX_USE_MODES = [
  "1",
  "5",
  "10",
  "25",
  "100",
  "unlimited",
  "custom",
] as const

function parsePositiveInt(value: string): number | null {
  const trimmed = value.trim()
  if (!/^\d+$/.test(trimmed)) return null
  const parsed = Number.parseInt(trimmed, 10)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

function getCustomUnit(unit: CustomExpiryUnit) {
  return (
    CUSTOM_EXPIRY_UNITS.find((item) => item.value === unit) ??
    CUSTOM_EXPIRY_UNITS[2]
  )
}

const createInviteFormSchema = z
  .object({
    expiryMode: z.enum(EXPIRY_MODES),
    customExpiryAmount: z.string(),
    customExpiryUnit: z.enum(CUSTOM_EXPIRY_UNIT_VALUES),
    maxUseMode: z.enum(MAX_USE_MODES),
    customMaxUses: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.expiryMode === "custom") {
      const amount = parsePositiveInt(values.customExpiryAmount)
      if (amount === null) {
        ctx.addIssue({
          code: "custom",
          path: ["customExpiryAmount"],
          message: "Expiration duration must be a positive whole number.",
        })
      } else if (
        amount * getCustomUnit(values.customExpiryUnit).seconds >
        MAX_CUSTOM_TTL_SECONDS
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["customExpiryAmount"],
          message: "Expiration duration cannot exceed 10 years.",
        })
      }
    }

    if (values.maxUseMode === "custom") {
      if (parsePositiveInt(values.customMaxUses) === null) {
        ctx.addIssue({
          code: "custom",
          path: ["customMaxUses"],
          message: "Max uses must be a positive whole number.",
        })
      }
    }
  })

type CreateInviteFormValues = z.infer<typeof createInviteFormSchema>

const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
})

const fullDateTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
})

const shortDateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
})

function formatRelativeCreated(createTime: Date, nowMs: number): string {
  const diffSeconds = Math.max(
    0,
    Math.round((nowMs - createTime.getTime()) / 1000)
  )

  if (diffSeconds < 60) {
    return "just now"
  }
  if (diffSeconds < 3600) {
    return relativeTimeFormatter.format(-Math.round(diffSeconds / 60), "minute")
  }
  if (diffSeconds < 86400) {
    return relativeTimeFormatter.format(-Math.round(diffSeconds / 3600), "hour")
  }
  if (diffSeconds < 86400 * 30) {
    return relativeTimeFormatter.format(-Math.round(diffSeconds / 86400), "day")
  }

  return shortDateFormatter.format(createTime)
}

function formatRelativeExpiry(expireTime: Date, nowMs: number): string {
  const diffSeconds = Math.round((expireTime.getTime() - nowMs) / 1000)
  const absSeconds = Math.abs(diffSeconds)
  const prefix = diffSeconds >= 0 ? "Expires" : "Expired"

  if (absSeconds < 60) {
    return diffSeconds >= 0 ? "Expires in <1m" : "Expired just now"
  }
  if (absSeconds < 3600) {
    return `${prefix} ${relativeTimeFormatter.format(Math.round(diffSeconds / 60), "minute")}`
  }
  if (absSeconds < 86400) {
    return `${prefix} ${relativeTimeFormatter.format(Math.round(diffSeconds / 3600), "hour")}`
  }
  if (absSeconds < 86400 * 60) {
    return `${prefix} ${relativeTimeFormatter.format(Math.round(diffSeconds / 86400), "day")}`
  }

  return `${prefix} ${fullDateTimeFormatter.format(expireTime)}`
}

function isInviteActive(invite: ConversationInvite, nowMs: number): boolean {
  if (!invite.active) return false
  if (invite.maxUseCount !== null && invite.useCount >= invite.maxUseCount) {
    return false
  }
  if (invite.expireTime !== null && invite.expireTime.getTime() <= nowMs) {
    return false
  }
  return true
}

function useNow(enabled: boolean) {
  const [nowMs, setNowMs] = React.useState(() => Date.now())

  React.useEffect(() => {
    if (!enabled) return
    const interval = window.setInterval(() => setNowMs(Date.now()), 60_000)
    return () => window.clearInterval(interval)
  }, [enabled])

  return nowMs
}

type ConversationInvitesDialogProps = {
  conversationId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ConversationInvitesDialog({
  conversationId,
  open,
  onOpenChange,
}: ConversationInvitesDialogProps) {
  const [status, setStatus] =
    React.useState<ConversationInviteStatusFilter>("active")
  const [pendingDelete, setPendingDelete] =
    React.useState<ConversationInvite | null>(null)
  const nowMs = useNow(open)

  const invitesQuery = useConversationInvites(conversationId, status, {
    enabled: open,
  })
  const deleteInviteMutation = useDeleteConversationInvite(conversationId)

  const { mutate: deleteInvite } = deleteInviteMutation

  const handleDeleteInvite = React.useCallback(
    (invite: ConversationInvite) => {
      if (isInviteActive(invite, Date.now())) {
        setPendingDelete(invite)
      } else {
        deleteInvite(invite.id)
      }
    },
    [deleteInvite]
  )

  const invites = React.useMemo(
    () =>
      invitesQuery.data?.pages.flatMap((page) => page.conversationInvites) ??
      [],
    [invitesQuery.data]
  )

  const creatorIds = React.useMemo(
    () => [
      ...new Set(
        invites
          .map((invite) => invite.userId)
          .filter((id): id is string => id !== null)
      ),
    ],
    [invites]
  )

  const activeCreatorIds = open ? creatorIds : []
  useSyncUsers(activeCreatorIds)
  const { data: creators } = useUsers(activeCreatorIds)

  const creatorUsernames = React.useMemo(() => {
    const map = new Map<string, string>()
    for (const user of creators) {
      if (user.state === "ready") {
        map.set(user.id, user.username)
      }
    }
    return map
  }, [creators])

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="gap-4 sm:max-w-lg *:min-w-0">
          <DialogHeader>
            <DialogTitle>Invite links</DialogTitle>
            <DialogDescription>
              Create and manage links people can use to join this conversation.
            </DialogDescription>
          </DialogHeader>

          <CreateInviteCard
            conversationId={conversationId}
            nowMs={nowMs}
            onCreated={() => setStatus("active")}
          />

          <Tabs
            value={status}
            onValueChange={(nextValue) =>
              setStatus(nextValue as ConversationInviteStatusFilter)
            }
            className="min-w-0"
          >
            <TabsList>
              <TabsTrigger value="active" className="cursor-pointer px-2.5">
                Active
              </TabsTrigger>
              <TabsTrigger value="inactive" className="cursor-pointer px-2.5">
                Inactive
              </TabsTrigger>
            </TabsList>

            <div className="max-h-[42vh] min-w-0 overflow-x-hidden overflow-y-auto rounded-lg border bg-card">
              {invitesQuery.isPending ? (
                <div className="divide-y divide-border">
                  {Array.from({ length: 3 }, (_, index) => (
                    <InviteRowSkeleton key={index} />
                  ))}
                </div>
              ) : invitesQuery.isError ? (
                <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-4">
                  <FieldError role="alert">
                    {invitesQuery.error instanceof Error
                      ? invitesQuery.error.message
                      : "Failed to load invite links."}
                  </FieldError>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() => void invitesQuery.refetch()}
                  >
                    Retry
                  </Button>
                </div>
              ) : invites.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
                  <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
                    {status === "active" ? (
                      <Link2 className="size-4" />
                    ) : (
                      <Clock className="size-4" />
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-foreground">
                      {status === "active"
                        ? "No active invite links"
                        : "No inactive invite links"}
                    </p>
                    <p className="text-[0.6875rem] text-muted-foreground">
                      {status === "active"
                        ? "Create a link above to invite others to this conversation."
                        : "Expired or fully used invite links will appear here."}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-border">
                    {invites.map((invite) => (
                      <InviteRow
                        key={invite.id}
                        invite={invite}
                        creatorUsername={
                          invite.userId
                            ? (creatorUsernames.get(invite.userId) ?? null)
                            : null
                        }
                        nowMs={nowMs}
                        onDelete={handleDeleteInvite}
                      />
                    ))}
                  </div>

                  {invitesQuery.hasNextPage && (
                    <div className="border-t p-2 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="cursor-pointer"
                        disabled={invitesQuery.isFetchingNextPage}
                        onClick={() => void invitesQuery.fetchNextPage()}
                      >
                        {invitesQuery.isFetchingNextPage ? <Spinner /> : null}
                        Load more
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </Tabs>
        </DialogContent>
      </Dialog>

      <RevokeInviteAlertDialog
        invite={pendingDelete}
        isPending={deleteInviteMutation.isPending}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !deleteInviteMutation.isPending) {
            setPendingDelete(null)
          }
        }}
        onConfirm={async (invite) => {
          await deleteInviteMutation.mutateAsync(invite.id)
        }}
      />
    </>
  )
}

function CreateInviteCard({
  conversationId,
  nowMs,
  onCreated,
}: {
  conversationId: string
  nowMs: number
  onCreated: () => void
}) {
  const createInviteMutation = useCreateConversationInvite(conversationId)
  const { copied, copy } = useCopyToClipboard()

  const {
    register,
    control,
    setValue,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateInviteFormValues>({
    resolver: zodResolver(createInviteFormSchema),
    defaultValues: {
      expiryMode: "7d",
      customExpiryAmount: "3",
      customExpiryUnit: "days",
      maxUseMode: "unlimited",
      customMaxUses: "50",
    },
  })

  const [
    expiryMode,
    customExpiryAmount,
    customExpiryUnit,
    maxUseMode,
    customMaxUses,
  ] = useWatch({
    control,
    name: [
      "expiryMode",
      "customExpiryAmount",
      "customExpiryUnit",
      "maxUseMode",
      "customMaxUses",
    ],
  })

  const customUnitConfig = getCustomUnit(customExpiryUnit)
  const parsedCustomAmount = parsePositiveInt(customExpiryAmount)
  const customTtlSeconds =
    parsedCustomAmount !== null
      ? parsedCustomAmount * customUnitConfig.seconds
      : null
  const customPreviewDate =
    customTtlSeconds !== null && customTtlSeconds <= MAX_CUSTOM_TTL_SECONDS
      ? new Date(nowMs + customTtlSeconds * 1000)
      : null

  const activeExpirySummary =
    expiryMode === "never"
      ? null
      : expiryMode === "custom"
        ? parsedCustomAmount !== null
          ? `Expires in ${parsedCustomAmount} ${parsedCustomAmount === 1 ? customUnitConfig.singular : customUnitConfig.plural}`
          : "Custom expiry"
        : `Expires in ${EXPIRY_FULL_LABELS[expiryMode] ?? "7 days"}`

  const parsedCustomMaxUses = parsePositiveInt(customMaxUses)
  const activeUsesSummary =
    maxUseMode === "unlimited"
      ? null
      : maxUseMode === "custom"
        ? parsedCustomMaxUses !== null
          ? `Max ${parsedCustomMaxUses} ${parsedCustomMaxUses === 1 ? "use" : "uses"}`
          : "Custom max uses"
        : `Max ${maxUseMode} ${maxUseMode === "1" ? "use" : "uses"}`

  const newInviteSummary =
    [activeExpirySummary, activeUsesSummary].filter(Boolean).join(" · ") ||
    "No limits"

  async function onSubmit(values: CreateInviteFormValues) {
    clearErrors("root")

    let ttlSeconds: number | undefined
    if (values.expiryMode === "custom") {
      const amount = parsePositiveInt(values.customExpiryAmount)
      if (amount !== null) {
        ttlSeconds = amount * getCustomUnit(values.customExpiryUnit).seconds
      }
    } else if (values.expiryMode !== "never") {
      ttlSeconds = EXPIRY_PRESETS.find(
        (preset) => preset.value === values.expiryMode
      )?.seconds
    }

    let maxUseCount: number | undefined
    if (values.maxUseMode === "custom") {
      maxUseCount = parsePositiveInt(values.customMaxUses) ?? undefined
    } else if (values.maxUseMode !== "unlimited") {
      maxUseCount = Number.parseInt(values.maxUseMode, 10)
    }

    try {
      const created = await createInviteMutation.mutateAsync({
        ttlSeconds,
        maxUseCount,
      })

      onCreated()
      await copy(buildInviteUrl(created.conversationId, created.code))
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to create invite link. Please try again.",
      })
    }
  }

  const isPending = isSubmitting || createInviteMutation.isPending

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Collapsible
        defaultOpen={false}
        className="min-w-0 space-y-3 rounded-lg border bg-muted/20 p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-foreground">
              New invite link
            </p>
            <p className="text-[0.6875rem] text-muted-foreground">
              {newInviteSummary}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <CollapsibleTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="cursor-pointer data-panel-open:bg-secondary data-panel-open:text-secondary-foreground"
                />
              }
            >
              <SlidersHorizontal />
              Options
            </CollapsibleTrigger>
            <Button
              type="submit"
              size="sm"
              className="w-24 cursor-pointer"
              disabled={isPending}
            >
              {isPending ? (
                <Spinner />
              ) : copied ? (
                <Check />
              ) : (
                <Plus />
              )}
              {copied ? "Copied" : "Create link"}
            </Button>
          </div>
        </div>

        <CollapsibleContent className="space-y-3">
          <Separator />

          <Field className="gap-1.5">
            <FieldTitle className="text-[0.6875rem] text-muted-foreground">
              Expires after
            </FieldTitle>
            <div className="flex flex-wrap gap-1">
              {EXPIRY_PRESETS.map((preset) => (
                <Button
                  key={preset.value}
                  type="button"
                  size="xs"
                  variant={expiryMode === preset.value ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => {
                    setValue("expiryMode", preset.value)
                    clearErrors("customExpiryAmount")
                    clearErrors("root")
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            {expiryMode === "custom" && (
              <div className="space-y-1 pt-1">
                <div className="flex items-center gap-1.5">
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    aria-label="Custom expiration amount"
                    aria-invalid={!!errors.customExpiryAmount}
                    placeholder="3"
                    className="w-20"
                    {...register("customExpiryAmount")}
                  />
                  <Select
                    items={CUSTOM_EXPIRY_UNIT_LABELS}
                    value={customExpiryUnit}
                    onValueChange={(nextValue) => {
                      if (!nextValue) return
                      setValue(
                        "customExpiryUnit",
                        nextValue as CustomExpiryUnit
                      )
                      clearErrors("customExpiryAmount")
                      clearErrors("root")
                    }}
                  >
                    <SelectTrigger className="w-28 cursor-pointer">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                      <SelectGroup>
                        {CUSTOM_EXPIRY_UNITS.map((unit) => (
                          <SelectItem
                            key={unit.value}
                            value={unit.value}
                            className="cursor-pointer"
                          >
                            {unit.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                {errors.customExpiryAmount ? (
                  <FieldError errors={[errors.customExpiryAmount]} />
                ) : customPreviewDate ? (
                  <FieldDescription className="text-[0.6875rem]">
                    Expires {fullDateTimeFormatter.format(customPreviewDate)}
                  </FieldDescription>
                ) : null}
              </div>
            )}
          </Field>

          <Field className="gap-1.5">
            <FieldTitle className="text-[0.6875rem] text-muted-foreground">
              Max uses
            </FieldTitle>
            <div className="flex flex-wrap gap-1">
              {MAX_USE_PRESETS.map((preset) => (
                <Button
                  key={preset.value}
                  type="button"
                  size="xs"
                  variant={maxUseMode === preset.value ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => {
                    setValue("maxUseMode", preset.value)
                    clearErrors("customMaxUses")
                    clearErrors("root")
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            {maxUseMode === "custom" && (
              <div className="space-y-1 pt-1">
                <InputGroup className="max-w-40">
                  <InputGroupInput
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    aria-label="Custom max uses"
                    aria-invalid={!!errors.customMaxUses}
                    placeholder="50"
                    {...register("customMaxUses")}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupText className="text-[0.6875rem]">uses</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                {errors.customMaxUses && (
                  <FieldError errors={[errors.customMaxUses]} />
                )}
              </div>
            )}
          </Field>
        </CollapsibleContent>

        {errors.root && (
          <FieldError role="alert">{errors.root.message}</FieldError>
        )}
      </Collapsible>
    </form>
  )
}

const InviteRow = React.memo(function InviteRow({
  invite,
  creatorUsername,
  nowMs,
  onDelete,
}: {
  invite: ConversationInvite
  creatorUsername: string | null
  nowMs: number
  onDelete: (invite: ConversationInvite) => void
}) {
  const { copied, copy } = useCopyToClipboard()
  const active = isInviteActive(invite, nowMs)
  const { fullUrl, displayUrl } = React.useMemo(() => {
    const path = buildInvitePath(invite.conversationId, invite.code)
    const origin =
      typeof window !== "undefined" ? window.location.origin : ""
    const host =
      typeof window !== "undefined" ? window.location.host : "velony.app"
    return {
      fullUrl: origin ? `${origin}${path}` : path,
      displayUrl: `${host}${path}`,
    }
  }, [invite.conversationId, invite.code])

  const usesText =
    invite.maxUseCount !== null
      ? `${invite.useCount}/${invite.maxUseCount} ${invite.maxUseCount === 1 ? "use" : "uses"}`
      : `${invite.useCount} ${invite.useCount === 1 ? "use" : "uses"}`
  const expiryText =
    invite.expireTime !== null
      ? formatRelativeExpiry(invite.expireTime, nowMs)
      : null
  const createdTimeText = formatRelativeCreated(invite.createTime, nowMs)
  const createdText = creatorUsername
    ? `Created by ${creatorUsername} ${createdTimeText}`
    : `Created ${createdTimeText}`

  return (
    <div className="min-w-0 space-y-1 px-3 py-2">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <p
          className="min-w-0 flex-1 truncate font-mono text-xs leading-snug text-foreground"
          title={fullUrl}
        >
          {displayUrl}
        </p>

        <div className="flex shrink-0 items-center gap-0.5">
          {active && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={copied ? "Copied invite link" : "Copy invite link"}
              className="cursor-pointer text-muted-foreground hover:text-foreground"
              onClick={() => void copy(fullUrl)}
            >
              {copied ? (
                <Check className="text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy />
              )}
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={active ? "Revoke invite link" : "Delete invite link"}
            className="cursor-pointer text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(invite)}
          >
            <Trash2 />
          </Button>
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-between gap-3 text-[0.6875rem] leading-snug text-muted-foreground">
        <p className="shrink-0">
          {expiryText ? `${usesText} · ${expiryText}` : usesText}
        </p>

        <p className="min-w-0 truncate text-right text-muted-foreground/75">
          {createdText}
        </p>
      </div>
    </div>
  )
})

function InviteRowSkeleton() {
  return (
    <div className="space-y-1.5 px-3 py-2" aria-hidden="true">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-3.5 w-56" />
        <div className="flex shrink-0 items-center gap-0.5">
          <Skeleton className="size-6 rounded-md" />
          <Skeleton className="size-6 rounded-md" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-3 w-36" />
      </div>
    </div>
  )
}

function RevokeInviteAlertDialog({
  invite,
  isPending,
  onOpenChange,
  onConfirm,
}: {
  invite: ConversationInvite | null
  isPending: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (invite: ConversationInvite) => Promise<void>
}) {
  const [error, setError] = React.useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    if (isPending && !nextOpen) return
    setError(null)
    onOpenChange(nextOpen)
  }

  async function handleConfirm() {
    if (!invite) return
    setError(null)
    try {
      await onConfirm(invite)
      onOpenChange(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to revoke invite link. Please try again."
      )
    }
  }

  return (
    <AlertDialog open={invite !== null} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke invite link?</AlertDialogTitle>
          <AlertDialogDescription>
            Anyone with this link will no longer be able to join. Current
            members will not be affected.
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
            onClick={(event) => {
              event.preventDefault()
              void handleConfirm()
            }}
          >
            {isPending ? <Spinner /> : null}
            Revoke
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
