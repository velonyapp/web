import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

export async function POST(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1/users/me:confirmEmailChange`, {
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

  const { avatarKey, ...user } = (await response.json()) as {
    avatarKey?: string
  } & Record<string, unknown>

  const assetBase = env.ASSET_URL.endsWith("/")
    ? env.ASSET_URL
    : `${env.ASSET_URL}/`

  return NextResponse.json(
    {
      ...user,
      ...(avatarKey && {
        avatarUrl: new URL(
          avatarKey.replace(/^\/+/, ""),
          assetBase
        ).toString(),
      }),
    },
    { status: response.status }
  )
}
