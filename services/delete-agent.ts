import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"

export async function deleteAgent(agentId: string): Promise<void> {
  const response = await apiFetch(`/api/agents/${encodeURIComponent(agentId)}`, {
    method: "DELETE",
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }
}
