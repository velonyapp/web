import { cache } from "react"
import type { Metadata } from "next"
import { cookies } from "next/headers"

import { env } from "@/env"
import {
  ConversationInviteInvalid,
  ConversationInviteLanding,
} from "@/features/conversations/components/conversation-invite-landing"
import { unpackInviteToken } from "@/lib/invites"
import {
  ConversationPreviewSchema,
  toConversationPreview,
} from "@/services/schemas"
import type { ConversationPreview } from "@/types/conversation-invite"

type InvitePageProps = {
  params: Promise<{
    token: string
  }>
}

const getConversationPreview = cache(
  async (
    conversationId: string,
    code: string
  ): Promise<ConversationPreview | undefined> => {
    const query = new URLSearchParams({ code }).toString()
    const url = `${env.API_URL}/v1/conversations/${encodeURIComponent(conversationId)}:preview?${query}`

    try {
      const response = await fetch(url, {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/protojson",
        },
      })

      if (!response.ok) {
        return undefined
      }

      const data: unknown = await response.json()
      const parsed = ConversationPreviewSchema.safeParse(data)
      if (!parsed.success) {
        return undefined
      }

      return toConversationPreview(parsed.data)
    } catch {
      return undefined
    }
  }
)

export async function generateMetadata({
  params,
}: InvitePageProps): Promise<Metadata> {
  const { token } = await params
  const unpacked = unpackInviteToken(token)
  const preview = unpacked
    ? await getConversationPreview(unpacked.conversationId, unpacked.code)
    : undefined

  if (!preview) {
    return {
      title: "Conversation Invite · VelonY",
      description: "Join a conversation on VelonY.",
      openGraph: {
        title: "Conversation Invite · VelonY",
        description: "Join a conversation on VelonY.",
        siteName: "VelonY",
        type: "website",
      },
    }
  }

  const memberText = `${preview.userCount} ${preview.userCount === 1 ? "member" : "members"}`
  const title = `Join "${preview.title}" · VelonY`
  const description =
    preview.description.trim() ||
    `You've been invited to join ${preview.title} (${memberText}) on VelonY.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: "VelonY",
      type: "website",
    },
  }
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params
  const unpacked = unpackInviteToken(token)

  if (!unpacked) {
    return <ConversationInviteInvalid />
  }

  const [preview, cookieStore] = await Promise.all([
    getConversationPreview(unpacked.conversationId, unpacked.code),
    cookies(),
  ])

  const isAuthenticated = Boolean(
    cookieStore.get("accessToken")?.value ||
      cookieStore.get("refreshToken")?.value
  )

  return (
    <ConversationInviteLanding
      conversationId={unpacked.conversationId}
      code={unpacked.code}
      isAuthenticated={isAuthenticated}
      initialPreview={preview}
    />
  )
}
