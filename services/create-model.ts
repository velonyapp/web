import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ModelSchema, toModel } from "@/services/schemas"
import type { Model, ModelProvider } from "@/types/model"

const CreateModelResponseSchema = ModelSchema.transform(toModel)

export type CreateModelInput = {
  displayName: string
  description?: string
  provider: ModelProvider
  baseUrl: string
  baseModel: string
  apiKey?: string
}

export async function createModel({
  displayName,
  description,
  provider,
  baseUrl,
  baseModel,
  apiKey,
}: CreateModelInput): Promise<Model> {
  const response = await apiFetch("/api/models", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      displayName,
      ...(description !== undefined && { description }),
      provider,
      baseUrl,
      baseModel,
      ...(apiKey !== undefined && apiKey !== "" && { apiKey }),
    }),
  })

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return CreateModelResponseSchema.parse(data)
}
