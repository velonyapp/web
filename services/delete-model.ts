import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function deleteModel(modelId: string): Promise<void> {
  const response = await apiFetch(`/api/models/${encodeURIComponent(modelId)}`, {
    method: "DELETE",
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
