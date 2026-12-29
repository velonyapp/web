import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ModelSchema, toModel } from "@/services/schemas"
import type { Model } from "@/types/model"

const GetModelResponseSchema = ModelSchema.transform(toModel)

export async function getModel(id: string): Promise<Model> {
  const response = await apiFetch(`/api/models/${encodeURIComponent(id)}`)

  if (response.status === 404) {
    return {
      id,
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
  }

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return GetModelResponseSchema.parse(data)
}
