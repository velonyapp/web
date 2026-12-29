import * as z from "zod"

import { apiFetch } from "@/lib/api/client"
import { KratosError } from "@/lib/api/errors"
import { modelName } from "@/lib/api/resource-names"
import { UserModelSchema, toUserModel } from "@/services/schemas"
import type { UserModel } from "@/types/user-model"

type Options = {
  pageSize?: number
  pageToken?: string
  modelId?: string
}

const ListUserModelsResponseSchema = z.object({
  userModels: z.array(UserModelSchema.transform(toUserModel)).default([]),
  nextPageToken: z.string().default(""),
})

export async function listUserModels(options: Options = {}): Promise<{
  userModels: UserModel[]
  nextPageToken: string
}> {
  const params = new URLSearchParams()
  if (options.pageSize !== undefined) {
    params.set("pageSize", String(options.pageSize))
  }
  if (options.pageToken) {
    params.set("pageToken", options.pageToken)
  }
  if (options.modelId) {
    params.set(
      "filter",
      `model = "${modelName.render({ model: options.modelId })}"`
    )
  }

  const query = params.toString()
  const response = await apiFetch(
    `/api/users/me/models${query ? `?${query}` : ""}`
  )

  if (!response.ok) {
    throw await KratosError.fromResponse(response)
  }

  const data: unknown = await response.json()
  return ListUserModelsResponseSchema.parse(data)
}
