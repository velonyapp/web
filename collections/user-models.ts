import {
  BasicIndex,
  collectionOptions,
  type SyncConfig,
} from "@tanstack/react-db"

import type { UserModel } from "@/types/user-model"

type Context = Parameters<SyncConfig<UserModel, string>["sync"]>[0]

export const userModelsCollection = collectionOptions("user-models", () => {
  let context: Context | undefined

  return {
    id: "user-models",
    getKey: (row: UserModel) => row.id,
    autoIndex: "eager",
    defaultIndexType: BasicIndex,
    startSync: true,
    gcTime: Infinity,

    sync: {
      sync(params: Context) {
        context = params

        return () => {
          context = undefined
        }
      },
    },

    utils: {
      applyPatches(patches: Parameters<Context["write"]>[0][]) {
        if (!context) {
          throw new Error("Sync not initialized")
        }

        const { begin, write, commit } = context

        begin()

        for (const patch of patches) {
          write(patch)
        }

        commit()
      },

      markReady() {
        context?.markReady()
      },
    },
  }
})
