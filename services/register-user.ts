import { KratosError } from "@/lib/api/errors"

export async function registerUser(username: string, password: string) {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
    credentials: "same-origin",
    cache: "no-store",
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
