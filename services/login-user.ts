import { KratosError, KratosErrorSchema } from "@/services/common"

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
    const json = await response.json().catch(() => undefined)
    const parsed = KratosErrorSchema.safeParse(json)
    throw new KratosError(
      response.status,
      parsed.success ? parsed.data : undefined
    )
  }
}
