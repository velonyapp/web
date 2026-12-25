import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

const ALLOWED_CONTENT_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
])
const MAX_AVATAR_BYTES = 5 * 1024 * 1024

interface RequestAvatarChangeResponse {
  uploadUrl?: string
}

interface UploadImageResponse {
  objectKey?: string
}

export async function POST(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value
  const rawContentType = req.headers.get("content-type") ?? ""
  const contentType = rawContentType.split(";")[0]?.trim().toLowerCase() ?? ""

  if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
    return NextResponse.json(
      { message: "Avatar must be a PNG, JPEG, or WebP image." },
      { status: 400 }
    )
  }

  const bytes = await req.arrayBuffer()
  if (bytes.byteLength === 0) {
    return NextResponse.json(
      { message: "Avatar image is empty." },
      { status: 400 }
    )
  }
  if (bytes.byteLength > MAX_AVATAR_BYTES) {
    return NextResponse.json(
      { message: "Avatar must be 5 MB or smaller." },
      { status: 413 }
    )
  }

  let requestResponse: Response
  try {
    requestResponse = await fetch(
      `${env.API_URL}/v1/users/me:requestAvatarChange`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/protojson",
          Accept: "application/protojson",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
        body: "{}",
      }
    )
  } catch {
    return NextResponse.json(
      { error: "Upstream service unavailable" },
      { status: 502 }
    )
  }

  if (!requestResponse.ok) {
    const headers = new Headers()
    const resContentType = requestResponse.headers.get("content-type")
    if (resContentType) headers.set("content-type", resContentType)

    return new NextResponse(await requestResponse.text(), {
      status: requestResponse.status,
      headers,
    })
  }

  const { uploadUrl } =
    (await requestResponse.json()) as RequestAvatarChangeResponse

  if (!uploadUrl) {
    return NextResponse.json(
      { message: "Upload URL was not returned by upstream service." },
      { status: 502 }
    )
  }

  let parsedUploadUrl: URL
  try {
    parsedUploadUrl = new URL(uploadUrl)
    if (
      parsedUploadUrl.protocol !== "https:" &&
      parsedUploadUrl.protocol !== "http:"
    ) {
      throw new Error("Invalid protocol")
    }
  } catch {
    return NextResponse.json(
      { message: "Invalid upload URL returned by upstream service." },
      { status: 502 }
    )
  }

  let uploadResponse: Response
  try {
    uploadResponse = await fetch(parsedUploadUrl, {
      method: "POST",
      headers: {
        "Content-Type": contentType,
        Accept: "application/protojson",
      },
      body: bytes,
    })
  } catch {
    return NextResponse.json(
      { error: "Upstream asset service unavailable" },
      { status: 502 }
    )
  }

  if (!uploadResponse.ok) {
    const headers = new Headers()
    const resContentType = uploadResponse.headers.get("content-type")
    if (resContentType) headers.set("content-type", resContentType)

    return new NextResponse(await uploadResponse.text(), {
      status: uploadResponse.status,
      headers,
    })
  }

  const { objectKey } = (await uploadResponse.json()) as UploadImageResponse

  if (!objectKey) {
    return NextResponse.json(
      { message: "Avatar key was not returned by asset service." },
      { status: 502 }
    )
  }

  const assetBase = env.ASSET_URL.endsWith("/")
    ? env.ASSET_URL
    : `${env.ASSET_URL}/`

  return NextResponse.json(
    {
      avatarUrl: new URL(
        objectKey.replace(/^\/+/, ""),
        assetBase
      ).toString(),
    },
    { status: 200 }
  )
}

export async function DELETE(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1/users/me:removeAvatar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/protojson",
        Accept: "application/protojson",
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: "{}",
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
