import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; messageId: string }> }
) {
  const { id, messageId } = await params
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(
      `${env.API_URL}/v1/conversations/${encodeURIComponent(id)}/messages/${encodeURIComponent(messageId)}?update_mask=content`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/protojson",
          Accept: "application/protojson",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
        body: await req.text(),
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

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; messageId: string }> }
) {
  const { id, messageId } = await params
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(
      `${env.API_URL}/v1/conversations/${encodeURIComponent(id)}/messages/${encodeURIComponent(messageId)}`,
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
