import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { modelName } from "@/lib/api/resource-names"
import { ModelSchema, toModel } from "@/services/schemas"
import type { Model } from "@/types/model"

const LookupModelsResponseSchema = z.object({
  models: z.record(z.string(), ModelSchema.transform(toModel)).default({}),
})

const MAX_BATCH_SIZE = 100

export async function lookupModels(ids: string[]): Promise<Map<string, Model>> {
  const modelMap = new Map<string, Model>()
  if (ids.length === 0) {
    return modelMap
  }

  const allNames = ids.map((id) =>
    id.startsWith("models/") ? id : modelName.render({ model: id })
  )

  for (let i = 0; i < allNames.length; i += MAX_BATCH_SIZE) {
    const batch = allNames.slice(i, i + MAX_BATCH_SIZE)
    const response = await apiFetch("/api/models/lookup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ names: batch }),
    })

    if (!response.ok) {
      throw await KratosError.fromResponse(response)
    }

    const data: unknown = await response.json()
    const { models } = LookupModelsResponseSchema.parse(data)

    for (const name of batch) {
      modelMap.set(
        name,
        models[name] ?? {
          id: modelName.match(name).model.toString(),
          userId: "",
          state: "missing",
          displayName: "",
          description: "",
          provider: "OPENAI_COMPATIBLE",
          baseUrl: "",
          baseModel: "",
          apiKeySet: false,
          avatarUrl: null,
          createTime: new Date(0),
          updateTime: new Date(0),
        }
      )
    }
  }

  return modelMap
}
