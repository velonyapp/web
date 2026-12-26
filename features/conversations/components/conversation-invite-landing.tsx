"use client"

import Link from "next/link"
import {
  AlertCircle,
  Clock,
  Link2Off,
  UsersRoundIcon,
} from "lucide-react"

import { VelonYWordmark } from "@/components/brand/velony-logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { FieldError } from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  ConversationAvatar,
  ConversationAvatarSkeleton,
} from "@/features/conversations/components/conversation-avatar"
import { useJoinConversation } from "@/features/conversations/hooks/use-join-conversation"
import { usePreviewConversation } from "@/features/conversations/hooks/use-preview-conversation"
import { KratosError } from "@/lib/api/errors"
import { buildInvitePath } from "@/lib/invites"
import type { Conversation } from "@/types/conversation"
import type { ConversationPreview } from "@/types/conversation-invite"

type ConversationInviteLandingProps = {
  conversationId: string
  code: string
  isAuthenticated: boolean
  initialPreview?: ConversationPreview
}

function getInviteErrorState(error: unknown): {
  icon: "expired" | "exhausted" | "invalid" | "unknown"
  title: string
  description: string
  retryable: boolean
} {
  if (error instanceof KratosError) {
    const message = error.message.toLowerCase()

    if (error.code === 400 && message.includes("expired")) {
      return {
        icon: "expired",
        title: "Invite link expired",
        description:
          "This invite link is no longer valid. Ask an admin for a fresh invite link.",
        retryable: false,
      }
    }

    if (error.code === 400 && message.includes("maximum uses")) {
      return {
        icon: "exhausted",
        title: "Invite limit reached",
        description:
          "This invite link has already been used the maximum number of times.",
        retryable: false,
      }
    }

    if (error.code === 404) {
      return {
        icon: "invalid",
        title: "Invalid invite link",
        description:
          "This invite link does not exist or has been revoked by an admin.",
        retryable: false,
      }
    }
  }

  return {
    icon: "unknown",
    title: "Unable to load invite",
    description:
      error instanceof Error
        ? error.message
        : "Something went wrong while loading this invite.",
    retryable: true,
  }
}

export function ConversationInviteInvalid() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center overflow-y-auto bg-muted p-4">
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <Link href="/" aria-label="VelonY home">
          <VelonYWordmark className="h-7 w-auto" />
        </Link>

        <Card className="w-full py-0">
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-full border bg-muted/50 text-muted-foreground">
                <Link2Off className="size-5" />
              </div>

              <div className="space-y-1">
                <h1 className="text-lg font-semibold tracking-tight">
                  Invalid invite link
                </h1>
                <p className="text-sm text-muted-foreground">
                  This invite link does not exist or has been revoked by an
                  admin.
                </p>
              </div>

              <div className="mt-2 flex w-full flex-col gap-2">
                <Button
                  size="lg"
                  className="w-full cursor-pointer"
                  nativeButton={false}
                  render={<Link href="/" />}
                >
                  Go to conversations
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function ConversationInviteLanding({
  conversationId,
  code,
  isAuthenticated,
  initialPreview,
}: ConversationInviteLandingProps) {
  const previewQuery = usePreviewConversation(
    conversationId,
    code,
    initialPreview
  )
  const joinMutation = useJoinConversation(conversationId, code)

  const invitePath = buildInvitePath(conversationId, code)
  const signinHref = `/onboarding/signin?next=${encodeURIComponent(invitePath)}`
  const signupHref = `/onboarding/signup?next=${encodeURIComponent(invitePath)}`

  const preview = previewQuery.data
  const previewConversation: Conversation | null = preview
    ? {
        id: conversationId,
        title: preview.title,
        description: preview.description,
        avatarUrl: null,
        state: "ready",
        createTime: new Date(0),
        updateTime: new Date(0),
      }
    : null

  const errorState = previewQuery.isError
    ? getInviteErrorState(previewQuery.error)
    : null

  return (
    <div className="flex h-dvh flex-col items-center justify-center overflow-y-auto bg-muted p-4">
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <Link href="/" aria-label="VelonY home">
          <VelonYWordmark className="h-7 w-auto" />
        </Link>

        <Card className="w-full py-0">
          <CardContent className="p-6">
            {previewQuery.isPending ? (
              <div
                className="flex flex-col items-center gap-4 text-center"
                aria-busy="true"
              >
                <ConversationAvatarSkeleton size="2xl" />
                <div className="w-full space-y-2">
                  <Skeleton className="mx-auto h-3.5 w-36" />
                  <Skeleton className="mx-auto h-6 w-3/5" />
                  <Skeleton className="mx-auto h-4 w-4/5" />
                </div>
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="mt-2 h-8 w-full rounded-md" />
              </div>
            ) : errorState ? (
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-full border bg-muted/50 text-muted-foreground">
                  {errorState.icon === "expired" ? (
                    <Clock className="size-5" />
                  ) : errorState.icon === "exhausted" ? (
                    <UsersRoundIcon className="size-5" />
                  ) : errorState.icon === "invalid" ? (
                    <Link2Off className="size-5" />
                  ) : (
                    <AlertCircle className="size-5" />
                  )}
                </div>

                <div className="space-y-1">
                  <h1 className="text-lg font-semibold tracking-tight">
                    {errorState.title}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {errorState.description}
                  </p>
                </div>

                <div className="mt-2 flex w-full flex-col gap-2">
                  {errorState.retryable && (
                    <Button
                      type="button"
                      size="lg"
                      className="w-full cursor-pointer"
                      onClick={() => void previewQuery.refetch()}
                    >
                      Try again
                    </Button>
                  )}
                  <Button
                    size="lg"
                    variant={errorState.retryable ? "outline" : "default"}
                    className="w-full cursor-pointer"
                    nativeButton={false}
                    render={<Link href="/" />}
                  >
                    Go to conversations
                  </Button>
                </div>
              </div>
            ) : preview && previewConversation ? (
              <div className="flex flex-col items-center gap-4 text-center">
                <ConversationAvatar
                  conversation={previewConversation}
                  size="2xl"
                />

                <div className="w-full space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    You&apos;ve been invited to join
                  </p>
                  <h1 className="text-xl font-semibold tracking-tight wrap-anywhere">
                    {preview.title}
                  </h1>
                  {preview.description.trim().length > 0 && (
                    <p className="text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted-foreground">
                      {preview.description}
                    </p>
                  )}
                </div>

                <Badge variant="secondary" className="gap-1.5 px-2.5 py-1 text-xs">
                  <UsersRoundIcon className="size-3" />
                  {preview.userCount}{" "}
                  {preview.userCount === 1 ? "member" : "members"}
                </Badge>

                {joinMutation.isError && (
                  <FieldError role="alert" className="text-center">
                    {joinMutation.error instanceof Error
                      ? joinMutation.error.message
                      : "Failed to join conversation. Please try again."}
                  </FieldError>
                )}

                <div className="mt-2 flex w-full flex-col gap-2">
                  {isAuthenticated ? (
                    <>
                      <Button
                        type="button"
                        size="lg"
                        className="w-full cursor-pointer"
                        disabled={joinMutation.isPending}
                        onClick={() => joinMutation.mutate()}
                      >
                        {joinMutation.isPending ? <Spinner /> : null}
                        {joinMutation.isPending
                          ? "Joining..."
                          : "Join conversation"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full cursor-pointer text-muted-foreground"
                        nativeButton={false}
                        render={<Link href="/" />}
                      >
                        Back to VelonY
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="lg"
                        className="w-full cursor-pointer"
                        nativeButton={false}
                        render={<Link href={signinHref} />}
                      >
                        Sign in to join
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full cursor-pointer"
                        nativeButton={false}
                        render={<Link href={signupHref} />}
                      >
                        Create an account
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
