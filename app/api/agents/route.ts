import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

function attachAvatarUrl(
  item: { avatarKey?: string } & Record<string, unknown>
): Record<string, unknown> {
  const { avatarKey, ...rest } = item
  if (!avatarKey) {
    return item
  }

  const assetBase = env.ASSET_URL.endsWith("/")
    ? env.ASSET_URL
    : `${env.ASSET_URL}/`

  return {
    ...rest,
    avatarUrl: new URL(avatarKey.replace(/^\/+/, ""), assetBase).toString(),
  }
}

export async function POST(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1/agents`, {
      method: "POST",
      headers: {
        "Content-Type": "application/protojson",
        Accept: "application/protojson",
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: await req.text(),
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

  const data = (await response.json()) as Record<string, unknown>
  return NextResponse.json(attachAvatarUrl(data), { status: response.status })
}
