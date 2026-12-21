import { NextRequest, NextResponse } from "next/server"
import { env } from "@/env"

interface RegisterUserResponse {
  accessToken: string
  refreshToken: string
}

export async function POST(req: NextRequest) {
  let response: Response
  try {
    response = await fetch(`${env.API_URL}/v1/users:register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/protojson",
        Accept: "application/protojson",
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

  const { accessToken, refreshToken, ...payload } =
    (await response.json()) as RegisterUserResponse & Record<string, unknown>

  const res = NextResponse.json(payload, { status: response.status })

  if (accessToken) {
    res.cookies.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    })
  }
  if (refreshToken) {
    res.cookies.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    })
  }

  return res
}
