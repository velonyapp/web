import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { ModelSchema, toModel } from "@/services/schemas"
import type { Model, ModelProvider } from "@/types/model"

const UpdateModelResponseSchema = ModelSchema.transform(toModel)

export type UpdateModelInput = {
  displayName?: string
  description?: string
  provider?: ModelProvider
  baseUrl?: string
  baseModel?: string
  /**
   * - `undefined`: keep existing API key (omitted from update_mask)
   * - `null`: clear existing API key (included in update_mask with no body value)
   * - `string`: set/replace API key
   */
  apiKey?: string | null
}

export async function updateModel(
  modelId: string,
  input: UpdateModelInput
): Promise<Model> {
  const paths: string[] = []
  const body: Record<string, unknown> = {}

  if (input.displayName !== undefined) {
    paths.push("display_name")
    body.displayName = input.displayName
  }
  if (input.description !== undefined) {
    paths.push("description")
    body.description = input.description
  }
  if (input.provider !== undefined) {
    paths.push("provider")
    body.provider = input.provider
  }
  if (input.baseUrl !== undefined) {
    paths.push("base_url")
    body.baseUrl = input.baseUrl
  }
  if (input.baseModel !== undefined) {
    paths.push("base_model")
    body.baseModel = input.baseModel
  }
  if (input.apiKey !== undefined) {
    paths.push("api_key")
    if (input.apiKey !== null) {
      body.apiKey = input.apiKey
    }
  }

  const params = new URLSearchParams()
  if (paths.length > 0) {
    params.set("update_mask", paths.join(","))
  }

  const query = params.toString()
  const response = await apiFetch(
    `/api/models/${encodeURIComponent(modelId)}${query ? `?${query}` : ""}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return UpdateModelResponseSchema.parse(data)
}
