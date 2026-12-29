import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { modelName } from "@/lib/api/resource-names"
import { UserModelSchema, toUserModel } from "@/services/schemas"
import type { UserModel } from "@/types/user-model"

export async function createUserModel(modelId: string): Promise<UserModel> {
  const response = await apiFetch("/api/users/me/models", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: modelName.render({ model: modelId }),
    }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return toUserModel(UserModelSchema.parse(data))
}
