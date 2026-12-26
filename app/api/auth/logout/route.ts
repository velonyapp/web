import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"
import { clearAuthCookies } from "@/lib/api/auth"

export async function POST(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1:logout`, {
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

  const headers = new Headers()
  const contentType = response.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)

  const res = new NextResponse(await response.text(), {
    status: response.status,
    headers,
  })

  if (response.ok || response.status === 401) {
    clearAuthCookies(res)
  }

  return res
}
