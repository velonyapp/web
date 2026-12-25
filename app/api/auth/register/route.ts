import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"
import { getForwardedClientHeaders, setSessionCookies } from "@/lib/api/auth"

interface RegisterResponse {
  session: string
  accessToken: string
  refreshToken: string
  accessTokenExpireTime: string
  refreshTokenExpireTime: string
}

export async function POST(req: NextRequest) {
  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1:register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/protojson",
        Accept: "application/protojson",
        ...getForwardedClientHeaders(req),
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

  const {
    session,
    accessToken,
    refreshToken,
    accessTokenExpireTime,
    refreshTokenExpireTime,
    ...payload
  } = (await response.json()) as RegisterResponse & Record<string, unknown>

  const res = NextResponse.json(payload, { status: response.status })

  setSessionCookies(res, {
    session,
    accessToken,
    refreshToken,
    accessTokenExpireTime,
    refreshTokenExpireTime,
  })

  return res
}
