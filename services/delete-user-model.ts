import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function deleteUserModel(userModelId: string): Promise<void> {
  const response = await apiFetch(
    `/api/users/me/models/${encodeURIComponent(userModelId)}`,
    {
      method: "DELETE",
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}

