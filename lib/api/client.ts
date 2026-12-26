import { KratosError } from "@/lib/api/errors"

let refreshPromise: Promise<void> | null = null

function redirectToSignIn() {
  if (
    typeof window !== "undefined" &&
    !window.location.pathname.startsWith("/onboarding")
  ) {
    const currentPath = `${window.location.pathname}${window.location.search}`
    const target =
      currentPath && currentPath !== "/"
        ? `/onboarding/signin?next=${encodeURIComponent(currentPath)}`
        : "/onboarding/signin"
    window.location.assign(target)
  }
}

function requestRefresh(): Promise<Response> {
  return fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
  })
}

function refreshSession(): Promise<void> {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    let response = await requestRefresh()

    if (!response.ok) {
      let error = await KratosError.fromResponse(response)

      if (response.status === 409 && error.reason === "VERSION_CONFLICT") {
        response = await requestRefresh()
        if (response.ok) return
        error = await KratosError.fromResponse(response)
      }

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
    await refreshSession()
    const retryResponse = await fetch(input, requestInit)
    if (retryResponse.status === 401) {
      redirectToSignIn()
    }
    return retryResponse
  }

  return response
}
