import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { SessionSchema, toSession } from "@/services/schemas"
import type { Session } from "@/types/session"

const ListSessionsResponseSchema = z.object({
  sessions: z.array(SessionSchema.transform(toSession)).default([]),
})

export async function listSessions(): Promise<Session[]> {
  const response = await apiFetch("/api/users/me/sessions")

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ListSessionsResponseSchema.parse(data).sessions
}
