"use client"

import { inArray, useLiveQuery } from "@tanstack/react-db"

import { modelsCollection } from "@/collections/models"

export function useModels(ids: string[]) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ model: modelsCollection })
        .where(({ model }) => inArray(model.id, ids)),
  })
}
