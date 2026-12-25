import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"
import {
  clearAuthCookies,
  getForwardedClientHeaders,
  setAccessTokenCookie,
} from "@/lib/api/auth"
import { sessionName } from "@/lib/api/resource-names"

interface RefreshSessionResponse {
  accessToken: string
  accessTokenExpireTime: string
}

function resolveCanonicalSession(session: string): string | null {
  try {
    const matched = sessionName.match(session)
    const userId = String(matched.user)
    const sessionId = String(matched.session)

    if (
      !userId ||
      !sessionId ||
      userId === "me" ||
      userId === "." ||
      userId === ".." ||
      sessionId === "." ||
      sessionId === ".."
    ) {
      return null
    }

    return `users/${encodeURIComponent(userId)}/sessions/${encodeURIComponent(sessionId)}`
  } catch {
    return null
  }
}

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get("refreshToken")?.value
  const session = req.cookies.get("session")?.value
  const canonicalSession = session ? resolveCanonicalSession(session) : null

  if (!refreshToken || !canonicalSession) {
    const res = NextResponse.json(
      { error: "Missing or invalid session credentials" },
      { status: 401 }
    )
    clearAuthCookies(res)
    return res
  }

  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1/${canonicalSession}:refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/protojson",
        Accept: "application/protojson",
        ...getForwardedClientHeaders(req),
      },
      body: JSON.stringify({ refreshToken }),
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

    const res = new NextResponse(await response.text(), {
      status: response.status,
      headers,
    })

    if (response.status === 401) {
      clearAuthCookies(res)
    }

    return res
  }

  const { accessToken, accessTokenExpireTime, ...payload } =
    (await response.json()) as RefreshSessionResponse & Record<string, unknown>

  const res = NextResponse.json(payload, { status: response.status })

  setAccessTokenCookie(res, accessToken, accessTokenExpireTime)

  return res
}
