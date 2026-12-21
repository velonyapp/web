import { NextRequest, NextResponse } from "next/server"
import * as z from "zod"

import { env } from "@/env"

const LookupMessagesBodySchema = z.object({
  names: z.array(z.string()),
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

  const parsed = LookupMessagesBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const accessToken = req.cookies.get("accessToken")?.value
  const searchParams = new URLSearchParams()
  for (const name of parsed.data.names) {
    searchParams.append("names", name)
  }

  const query = searchParams.toString()
  const url = `${env.API_URL}/v1/conversations/${encodeURIComponent(id)}/messages:lookup${query ? `?${query}` : ""}`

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
