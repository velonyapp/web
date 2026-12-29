"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { userModelsCollection } from "@/collections/user-models"

export function useUserModel(modelId: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ userModel: userModelsCollection })
        .where(({ userModel }) => eq(userModel.modelId, modelId))
        .findOne(),
  })
}
