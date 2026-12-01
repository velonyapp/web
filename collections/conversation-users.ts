import {
  BasicIndex,
  collectionOptions,
  type SyncConfig,
} from "@tanstack/react-db"

import type { ConversationUser } from "@/types/conversation-user"

type Context = Parameters<SyncConfig<ConversationUser, string>["sync"]>[0]

export const conversationUsersCollection = collectionOptions(
  "conversation-users",
  () => {
    let context: Context | undefined

    return {
      id: "conversation-users",
      getKey: (row: ConversationUser) => row.id,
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
  }
)
