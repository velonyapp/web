import * as React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import type { Conversation } from "@/types/conversation"
import { cn } from "cn"
import {
  AnchorIcon,
  CompassIcon,
  FlameIcon,
  Flower2Icon,
  GemIcon,
  LeafIcon,
  MoonIcon,
  MountainIcon,
  OrbitIcon,
  RocketIcon,
  SparklesIcon,
  StarIcon,
  SunIcon,
  WavesIcon,
  WindIcon,
  ZapIcon,
} from "lucide-react"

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

const ICONS = [
  StarIcon,
  SunIcon,
  MoonIcon,
  OrbitIcon,
  LeafIcon,
  Flower2Icon,
  MountainIcon,
  WavesIcon,
  FlameIcon,
  ZapIcon,
  SparklesIcon,
  WindIcon,
  CompassIcon,
  RocketIcon,
  GemIcon,
  AnchorIcon,
]

const SIZES = {
  xs: { avatar: "size-6", icon: "size-3" },
  sm: { avatar: "size-8", icon: "size-4" },
  md: { avatar: "size-10", icon: "size-5" },
  lg: { avatar: "size-12", icon: "size-6" },
  xl: { avatar: "size-16", icon: "size-8" },
  "2xl": { avatar: "size-20", icon: "size-10" },
  "3xl": { avatar: "size-24", icon: "size-12" },
}

type ConversationAvatarProps = Omit<
  React.ComponentProps<typeof Avatar>,
  "size"
> & {
  conversation: Conversation
  size?: keyof typeof SIZES
}

export function ConversationAvatar({
  conversation,
  size = "md",
  className,
  ...props
}: ConversationAvatarProps) {
  const avatarHash = hash(conversation.id)
  const Icon = ICONS[(avatarHash >>> 16) % ICONS.length]

  return (
    <Avatar
      className={cn(
        "rounded-[20%] after:rounded-[inherit]",
        SIZES[size].avatar,
        className
      )}
      {...props}
    >
      <AvatarImage
        className="rounded-[inherit]"
        src={conversation.avatarUrl ?? undefined}
        alt={`${conversation.title} avatar`}
      />
      <AvatarFallback
        role="img"
        aria-label={`${conversation.title} avatar`}
        className={cn("rounded-[inherit]", COLORS[avatarHash % COLORS.length])}
      >
        <Icon className={SIZES[size].icon} aria-hidden="true" />
      </AvatarFallback>
    </Avatar>
  )
}

type ConversationAvatarSkeletonProps = React.ComponentProps<typeof Skeleton> & {
  size?: keyof typeof SIZES
}

export function ConversationAvatarSkeleton({
  size = "md",
  className,
  ...props
}: ConversationAvatarSkeletonProps) {
  return (
    <Skeleton
      className={cn("shrink-0 rounded-[20%]", SIZES[size].avatar, className)}
      {...props}
    />
  )
}

function hash(conversationId: string) {
  let hash = 0

  for (const char of conversationId) {
    hash = (hash * 31 + char.codePointAt(0)!) | 0
  }

  return hash >>> 0
}
