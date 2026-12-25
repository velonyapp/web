import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

const UploadAvatarResponseSchema = z.object({
  avatarUrl: z.string(),
})

export async function uploadAvatar(file: File): Promise<string> {
  const response = await apiFetch("/api/users/me/avatar", {
    method: "POST",
    headers: {
      "Content-Type": file.type,
    },
    body: file,
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return UploadAvatarResponseSchema.parse(data).avatarUrl
}
