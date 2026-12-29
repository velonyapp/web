"use client"

import { eq, useLiveQuery } from "@tanstack/react-db"

import { userModelsCollection } from "@/collections/user-models"

export function useUserModelList() {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ userModel: userModelsCollection })
        .where(({ userModel }) => eq(userModel.state, "ready"))
        .orderBy(({ userModel }) => userModel.createTime, "desc")
        .orderBy(({ userModel }) => userModel.id, "desc"),
  })
}
