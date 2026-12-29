"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { modelsCollection } from "@/collections/models"

export function useModel(id: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ model: modelsCollection })
        .where(({ model }) => eq(model.id, id))
        .findOne(),
  })
}
