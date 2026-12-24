import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

interface RefreshUserSessionResponse {
  accessToken: string
  refreshToken: string
  accessTokenExpireTime: string
  refreshTokenExpireTime: string
}

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get("refreshToken")?.value
  if (!refreshToken) {
    const res = NextResponse.json(
      { error: "Missing refresh token" },
      { status: 401 }
    )
    res.cookies.delete("accessToken")
    res.cookies.delete("refreshToken")
    return res
  }

  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1/users:refreshSession`, {
      method: "POST",
      headers: {
        "Content-Type": "application/protojson",
        Accept: "application/protojson",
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
      res.cookies.delete("accessToken")
      res.cookies.delete("refreshToken")
    }

    return res
  }

  const {
    accessToken,
    refreshToken: newRefreshToken,
    accessTokenExpireTime,
    refreshTokenExpireTime,
    ...payload
  } = (await response.json()) as RefreshUserSessionResponse &
    Record<string, unknown>

  const res = NextResponse.json(payload, { status: response.status })

  if (accessToken) {
    const expires = accessTokenExpireTime
      ? new Date(accessTokenExpireTime)
      : undefined
    res.cookies.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      ...(expires && !Number.isNaN(expires.getTime()) && { expires }),
    })
  }
  if (newRefreshToken) {
    const expires = refreshTokenExpireTime
      ? new Date(refreshTokenExpireTime)
      : undefined
    res.cookies.set("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      ...(expires && !Number.isNaN(expires.getTime()) && { expires }),
    })
  }

  return res
}
