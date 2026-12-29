import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

export async function GET(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value
  const params = new URLSearchParams()

  const pageSize = req.nextUrl.searchParams.get("pageSize")
  if (pageSize) params.set("page_size", pageSize)

  const pageToken = req.nextUrl.searchParams.get("pageToken")
  if (pageToken) params.set("page_token", pageToken)

  const filter = req.nextUrl.searchParams.get("filter")
  if (filter) params.set("filter", filter)

  const query = params.toString()
  const url = `${env.API_URL}/v1/users/me/agents${query ? `?${query}` : ""}`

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

export async function POST(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1/users/me/agents`, {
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
