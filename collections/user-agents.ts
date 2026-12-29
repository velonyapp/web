import {
  BasicIndex,
  collectionOptions,
  type SyncConfig,
} from "@tanstack/react-db"

import type { UserAgent } from "@/types/user-agent"

type Context = Parameters<SyncConfig<UserAgent, string>["sync"]>[0]

export const userAgentsCollection = collectionOptions("user-agents", () => {
  let context: Context | undefined

  return {
    id: "user-agents",
    getKey: (row: UserAgent) => row.id,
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
