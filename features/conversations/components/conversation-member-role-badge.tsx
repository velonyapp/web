import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import type { ConversationUser } from "@/types/conversation-user"

const ROLE_BADGE_CLASSES = {
  owner:
    "border-sky-500/25 bg-sky-500/10 text-sky-800 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300",
  admin:
    "border-slate-500/20 bg-slate-500/10 text-slate-600 dark:border-slate-400/20 dark:bg-slate-500/15 dark:text-slate-300",
} satisfies Record<Exclude<ConversationUser["role"], "member">, string>

export function ConversationMemberRoleBadge({
  role,
}: {
  role: ConversationUser["role"]
}) {
  if (role === "member") return null

  return (
    <Badge
      variant="secondary"
      className={cn("w-16 rounded-sm capitalize", ROLE_BADGE_CLASSES[role])}
    >
      {role}
    </Badge>
  )
}
