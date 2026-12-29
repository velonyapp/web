import { NextRequest, NextResponse } from "next/server"
import * as z from "zod"

import { env } from "@/env"

const LookupModelsBodySchema = z.object({
  names: z.array(z.string()),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const parsed = LookupModelsBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const accessToken = req.cookies.get("accessToken")?.value
  const params = new URLSearchParams()
  for (const name of parsed.data.names) {
    params.append("names", name)
  }

  const query = params.toString()
  const url = `${env.API_URL}/v1/models:lookup${query ? `?${query}` : ""}`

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

  if (!response.ok) {
    const headers = new Headers()
    const contentType = response.headers.get("content-type")
    if (contentType) headers.set("content-type", contentType)

    return new NextResponse(await response.text(), {
      status: response.status,
      headers,
    })
  }

  const data = (await response.json()) as {
    models?: Record<string, { avatarKey?: string } & Record<string, unknown>>
  } & Record<string, unknown>

  const assetBase = env.ASSET_URL.endsWith("/")
    ? env.ASSET_URL
    : `${env.ASSET_URL}/`

  const models = Object.fromEntries(
    Object.entries(data.models ?? {}).map(([key, value]) => {
      const { avatarKey, ...model } = value
      return [
        key,
        {
          ...model,
          ...(avatarKey && {
            avatarUrl: new URL(
              avatarKey.replace(/^\/+/, ""),
              assetBase
            ).toString(),
          }),
        },
      ]
    })
  )

  return NextResponse.json(
    {
      ...data,
      models,
    },
    { status: response.status }
  )
}
