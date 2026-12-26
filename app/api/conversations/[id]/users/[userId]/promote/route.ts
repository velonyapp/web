import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  const { id, userId } = await params
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(
      `${env.API_URL}/v1/conversations/${encodeURIComponent(id)}/users/${encodeURIComponent(userId)}:promote`,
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

  const headers = new Headers()
  const contentType = response.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)

  return new NextResponse(await response.text(), {
    status: response.status,
    headers,
  })
}
