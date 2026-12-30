import { NextRequest, NextResponse } from "next/server"
import * as z from "zod"

import { env } from "@/env"

const LookupConversationAgentsBodySchema = z
  .object({
    names: z.array(z.string()).default([]),
    agents: z.array(z.string()).default([]),
  })
  .refine((data) => data.names.length > 0 || data.agents.length > 0, {
    message: "At least one of names or agents is required",
  })

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const parsed = LookupConversationAgentsBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const accessToken = req.cookies.get("accessToken")?.value
  const searchParams = new URLSearchParams()
  for (const name of parsed.data.names) {
    searchParams.append("names", name)
  }
  for (const agent of parsed.data.agents) {
    searchParams.append("agents", agent)
  }

  const query = searchParams.toString()
  const url = `${env.API_URL}/v1/conversations/${encodeURIComponent(id)}/agents:lookup${query ? `?${query}` : ""}`

  let response: Response
  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/protojson",
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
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
