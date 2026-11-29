import * as React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import type { User } from "@/features/identity/types/user"
import { UserRoundXIcon } from "lucide-react"
import { cn } from "cn"

const COLORS = [
  "bg-rose-500/15 text-rose-300",
  "bg-pink-500/15 text-pink-300",
  "bg-fuchsia-500/15 text-fuchsia-300",
  "bg-purple-500/15 text-purple-300",
  "bg-violet-500/15 text-violet-300",
  "bg-indigo-500/15 text-indigo-300",
  "bg-blue-500/15 text-blue-300",
  "bg-sky-500/15 text-sky-300",
  "bg-cyan-500/15 text-cyan-300",
  "bg-teal-500/15 text-teal-300",
  "bg-emerald-500/15 text-emerald-300",
  "bg-green-500/15 text-green-300",
  "bg-lime-500/15 text-lime-300",
  "bg-amber-500/15 text-amber-300",
  "bg-orange-500/15 text-orange-300",
  "bg-slate-500/15 text-slate-300",
]

const SIZES = {
  xs: { avatar: "size-6", fallback: "text-[10px]", icon: "size-3" },
  sm: { avatar: "size-8", fallback: "text-xs", icon: "size-4" },
  md: { avatar: "size-10", fallback: "text-sm", icon: "size-5" },
  lg: { avatar: "size-12", fallback: "text-lg", icon: "size-6" },
  xl: { avatar: "size-16", fallback: "text-2xl", icon: "size-8" },
  "2xl": { avatar: "size-20", fallback: "text-3xl", icon: "size-10" },
  "3xl": { avatar: "size-24", fallback: "text-4xl", icon: "size-12" },
}

type AvatarProps = Omit<React.ComponentProps<typeof Avatar>, "size"> & {
  size?: keyof typeof SIZES
}

type ConversationMessageUserAvatarProps = AvatarProps & {
  user: User
}

export function ConversationMessageUserAvatar({
  user,
  ...props
}: ConversationMessageUserAvatarProps) {
  switch (user.state) {
    case "pending":
      return <ConversationMessageUserAvatarPending {...props} />
    case "ready":
      return <ConversationMessageUserAvatarReady user={user} {...props} />
    case "missing":
      return <ConversationMessageUserAvatarMissing {...props} />
  }
}

export function ConversationMessageUserAvatarPending({
  size = "sm",
  className,
  ...props
}: AvatarProps) {
  return (
    <Avatar className={cn(SIZES[size].avatar, className)} {...props}>
      <Skeleton className="size-full rounded-full" />
    </Avatar>
  )
}

type ConversationMessageUserAvatarReadyProps = AvatarProps & {
  user: User
}

export function ConversationMessageUserAvatarReady({
  user,
  size = "sm",
  className,
  ...props
}: ConversationMessageUserAvatarReadyProps) {
  return (
    <Avatar className={cn(SIZES[size].avatar, className)} {...props}>
      <AvatarImage src={user.avatarUrl ?? undefined} alt={user.username} />
      <AvatarFallback
        className={cn("font-medium", SIZES[size].fallback, color(user.id))}
      >
        {initials(user.username)}
      </AvatarFallback>
    </Avatar>
  )
}

export function ConversationMessageUserAvatarMissing({
  size = "sm",
  className,
  ...props
}: AvatarProps) {
  return (
    <Avatar className={cn(SIZES[size].avatar, className)} {...props}>
      <AvatarFallback className="bg-zinc-500/15 text-zinc-400">
        <UserRoundXIcon className={SIZES[size].icon} />
      </AvatarFallback>
    </Avatar>
  )
}

function initials(username: string) {
  return username
    .trim()
    .split(/\s+/)
    .map((word) => word.match(/[\p{L}\p{N}]/u)?.[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function color(userId: string) {
  let hash = 0

  for (const char of userId) {
    hash = (hash * 31 + char.codePointAt(0)!) | 0
  }

  return COLORS[(hash >>> 0) % COLORS.length]
}
