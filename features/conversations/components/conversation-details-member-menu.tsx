"use client"

import * as React from "react"
import { SubSidebarMenu, SubSidebarMenuItem } from "@/components/ui/sub-sidebar"
import {
  ConversationDetailsMemberMenuItem,
  ConversationDetailsMemberMenuItemSkeleton,
} from "@/features/conversations/components/conversation-details-member-menu-item"
import { useConversationUserList } from "@/features/conversations/hooks/use-conversation-user-list"
import { useSyncConversationUserList } from "@/features/conversations/hooks/use-sync-conversation-user-list"
import { useSyncUsers } from "@/features/conversations/hooks/use-sync-users"
import { useIntersection } from "@/hooks/use-intersection"
import { useUsers } from "@/features/conversations/hooks/use-users"

type ConversationDetailsMemberMenuProps = React.ComponentProps<
  typeof SubSidebarMenu
> & {
  conversationId: string
  viewportRef: React.RefObject<HTMLDivElement | null>
}

export function ConversationDetailsMemberMenu({
  conversationId,
  viewportRef,
  ...props
}: ConversationDetailsMemberMenuProps) {
  const { data: conversationUsers } = useConversationUserList(conversationId)
  const userIds = conversationUsers.map(({ userId }) => userId)

  const { data: users } = useUsers(userIds)

  const { isPending, isFetching, fetchNextPage, hasNextPage } =
    useSyncConversationUserList(conversationId)
  useSyncUsers(userIds)

  const observerRef = useIntersection<HTMLLIElement>({
    viewportRef,
    targetId: conversationUsers.at(-1)?.id,
    rootMargin: "0px 0px 750px 0px",
    onIntersection: () => {
      if (hasNextPage && !isFetching) {
        void fetchNextPage({ cancelRefetch: false })
      }
    },
  })

  return (
    <SubSidebarMenu
      aria-label="Conversation members"
      aria-busy={isPending}
      {...props}
    >
      {isPending && conversationUsers.length === 0
        ? Array.from({ length: 3 }, (_, index) => (
            <ConversationDetailsMemberMenuItemSkeleton key={index} />
          ))
        : conversationUsers.map((conversationUser) => {
            const user = users.find((u) => u.id === conversationUser.userId)
            if (!user) return null

            return (
              <ConversationDetailsMemberMenuItem
                key={conversationUser.id}
                user={user}
                conversationUser={conversationUser}
              />
            )
          })}
      <SubSidebarMenuItem
        ref={observerRef}
        aria-hidden="true"
        className="h-px"
      />
    </SubSidebarMenu>
  )
}
