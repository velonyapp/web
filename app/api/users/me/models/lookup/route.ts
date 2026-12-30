import { NextRequest, NextResponse } from "next/server"
import * as z from "zod"

import { env } from "@/env"

const LookupUserModelsBodySchema = z.object({
  models: z.array(z.string()),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const parsed = LookupUserModelsBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const accessToken = req.cookies.get("accessToken")?.value
  const params = new URLSearchParams()
  for (const model of parsed.data.models) {
    params.append("models", model)
  }

  const query = params.toString()
  const url = `${env.API_URL}/v1/users/me/models:lookup${query ? `?${query}` : ""}`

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
