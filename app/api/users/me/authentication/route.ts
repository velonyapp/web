import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

export async function GET(req: NextRequest) {
  const accessToken = req.cookies.get("accessToken")?.value

  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1/users/me/authentication`, {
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
