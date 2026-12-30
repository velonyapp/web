import { NextRequest, NextResponse } from "next/server"
import * as z from "zod"

import { env } from "@/env"

const LookupConversationUsersBodySchema = z
  .object({
    names: z.array(z.string().min(1)).default([]),
    users: z.array(z.string().min(1)).default([]),
  })
  .refine(({ names, users }) => {
    const count = names.length + users.length
    return count >= 1 && count <= 100
  })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body: unknown = await req.json().catch(() => null)
  const parsed = LookupConversationUsersBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const accessToken = req.cookies.get("accessToken")?.value
  const searchParams = new URLSearchParams()
  for (const name of parsed.data.names) searchParams.append("names", name)
  for (const user of parsed.data.users) searchParams.append("users", user)

  const url = `${env.API_URL}/v1/conversations/${encodeURIComponent(id)}/users:lookup?${searchParams}`

  let response: Response
  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/protojson",
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      cache: "no-store",
    })
  } catch {
    return NextResponse.json(
      { error: "Upstream service unavailable" },
      { status: 502 }
    )
  }

  const headers = new Headers()
  const contentType = response.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)

  return new NextResponse(await response.text(), {
    status: response.status,
    headers,
  })
}
