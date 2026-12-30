import {
  BasicIndex,
  collectionOptions,
  type SyncConfig,
} from "@tanstack/react-db"

import type { ConversationAgent } from "@/types/conversation-agent"

type Context = Parameters<SyncConfig<ConversationAgent, string>["sync"]>[0]

export const conversationAgentsCollection = collectionOptions(
  "conversation-agents",
  () => {
    let context: Context | undefined

    return {
      id: "conversation-agents",
      getKey: (row: ConversationAgent) => row.id,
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
