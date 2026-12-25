import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(
      `${env.API_URL}/v1/users/${encodeURIComponent(id)}`,
      {
        method: "GET",
        headers: {
          Accept: "application/protojson",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
      }
    )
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
