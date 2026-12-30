import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { modelName } from "@/lib/api/resource-names"
import { UserModelSchema, toUserModel } from "@/services/schemas"
import type { UserModel } from "@/types/user-model"

const LookupUserModelsResponseSchema = z.object({
  userModels: z
    .record(z.string(), UserModelSchema.transform(toUserModel))
    .default({}),
})

const MAX_BATCH_SIZE = 100

export async function lookupUserModels(
  modelIds: string[]
): Promise<Map<string, UserModel>> {
  const userModelMap = new Map<string, UserModel>()
  if (modelIds.length === 0) {
    return userModelMap
  }

  const allModels = modelIds.map((id) =>
    id.startsWith("models/") ? id : modelName.render({ model: id })
  )

  for (let i = 0; i < allModels.length; i += MAX_BATCH_SIZE) {
    const batch = allModels.slice(i, i + MAX_BATCH_SIZE)
    const response = await apiFetch("/api/users/me/models/lookup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ models: batch }),
    })

    if (!response.ok) {
      throw await KratosError.fromResponse(response)
    }

    const data: unknown = await response.json()
    const { userModels } = LookupUserModelsResponseSchema.parse(data)

    for (const userModel of Object.values(userModels)) {
      userModelMap.set(userModel.modelId, userModel)
    }
  }

  return userModelMap
}
