import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const accessToken = req.cookies.get("accessToken")?.value
  const searchParams = new URLSearchParams()

  const pageSize = req.nextUrl.searchParams.get("pageSize")
  if (pageSize) searchParams.set("page_size", pageSize)

  const pageToken = req.nextUrl.searchParams.get("pageToken")
  if (pageToken) searchParams.set("page_token", pageToken)

  const query = searchParams.toString()
  const url = `${env.API_URL}/v1/conversations/${encodeURIComponent(id)}/messages${query ? `?${query}` : ""}`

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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const accessToken = req.cookies.get("accessToken")?.value
  const searchParams = new URLSearchParams()

  const messageId = req.nextUrl.searchParams.get("messageId")
  if (messageId) searchParams.set("message_id", messageId)

  const query = searchParams.toString()
  const url = `${env.API_URL}/v1/conversations/${encodeURIComponent(id)}/messages${query ? `?${query}` : ""}`

  let response: Response
  try {
    response = await fetch(url, {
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

  const headers = new Headers()
  const contentType = response.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)

  return new NextResponse(await response.text(), {
    status: response.status,
    headers,
  })
}
