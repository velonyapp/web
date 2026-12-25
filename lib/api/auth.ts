import { NextRequest, NextResponse } from "next/server"

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
}

function parseExpires(value?: string): Date | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export function setAccessTokenCookie(
  res: NextResponse,
  accessToken?: string,
  accessTokenExpireTime?: string
) {
  if (!accessToken) return

  const expires = parseExpires(accessTokenExpireTime)
  res.cookies.set("accessToken", accessToken, {
    ...COOKIE_OPTIONS,
    ...(expires && { expires }),
  })
}

export function setSessionCookies(
  res: NextResponse,
  params: {
    session?: string
    accessToken?: string
    refreshToken?: string
    accessTokenExpireTime?: string
    refreshTokenExpireTime?: string
  }
) {
  setAccessTokenCookie(res, params.accessToken, params.accessTokenExpireTime)

  const refreshExpires = parseExpires(params.refreshTokenExpireTime)

  if (params.refreshToken) {
    res.cookies.set("refreshToken", params.refreshToken, {
      ...COOKIE_OPTIONS,
      ...(refreshExpires && { expires: refreshExpires }),
    })
  }

  if (params.session) {
    res.cookies.set("session", params.session, {
      ...COOKIE_OPTIONS,
      ...(refreshExpires && { expires: refreshExpires }),
    })
  }
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.delete("accessToken")
  res.cookies.delete("refreshToken")
  res.cookies.delete("session")
}

export function getForwardedClientHeaders(
  req: NextRequest
): Record<string, string> {
  const headers: Record<string, string> = {}

  const userAgent = req.headers.get("user-agent")
  if (userAgent) headers["User-Agent"] = userAgent

  const forwardedFor = req.headers.get("x-forwarded-for")
  if (forwardedFor) headers["X-Forwarded-For"] = forwardedFor

  const realIp = req.headers.get("x-real-ip")
  if (realIp) headers["X-Real-IP"] = realIp

  return headers
}
