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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(
      `${env.API_URL}/v1/models/${encodeURIComponent(id)}`,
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

  const data = (await response.json()) as Record<string, unknown>
  return NextResponse.json(attachAvatarUrl(data), { status: response.status })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const accessToken = req.cookies.get("accessToken")?.value
  const searchParams = new URLSearchParams()

  const updateMask = req.nextUrl.searchParams.get("update_mask")
  if (updateMask) searchParams.set("update_mask", updateMask)

  const query = searchParams.toString()
  const url = `${env.API_URL}/v1/models/${encodeURIComponent(id)}${query ? `?${query}` : ""}`

  let response: Response
  try {
    response = await fetch(url, {
      method: "PATCH",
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

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(
      `${env.API_URL}/v1/models/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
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

  const headers = new Headers()
  const contentType = response.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)

  return new NextResponse(await response.text(), {
    status: response.status,
    headers,
  })
}
