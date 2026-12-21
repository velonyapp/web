import { KratosError } from "@/lib/api/errors"

export async function loginUser(identity: string, password: string) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ identity, password }),
    credentials: "same-origin",
    cache: "no-store",
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
