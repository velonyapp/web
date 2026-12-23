import { KratosError, KratosErrorSchema } from "@/lib/api/errors"

let refreshPromise: Promise<void> | null = null

function redirectToSignIn() {
  if (
    typeof window !== "undefined" &&
    !window.location.pathname.startsWith("/onboarding")
  ) {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/onboarding/signin")
  }
}

function refreshSession(): Promise<void> {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    })

    if (!response.ok) {
      const error = await KratosError.fromResponse(response)

      if (response.status === 401) {
        redirectToSignIn()
      }

      throw error
    }
  })().finally(() => {
    refreshPromise = null
  })

  return refreshPromise
}

export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const requestInit: RequestInit = {
    credentials: "same-origin",
    cache: "no-store",
    ...init,
  }

  const response = await fetch(input, requestInit)

  if (response.status === 401) {
    const json = await response
      .clone()
      .json()
      .catch(() => undefined)
    const parsed = KratosErrorSchema.safeParse(json)

    if (parsed.success && parsed.data.reason === "JWT_TOKEN_EXPIRED") {
      await refreshSession()
      const retryResponse = await fetch(input, requestInit)
      if (retryResponse.status === 401) {
        redirectToSignIn()
      }
      return retryResponse
    }

    redirectToSignIn()
  }

  return response
}
