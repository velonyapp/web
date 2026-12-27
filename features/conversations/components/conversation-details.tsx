"use client"

import * as React from "react"
import { Link2, LogOut, MoreHorizontal, Trash2, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SubSidebar,
  SubSidebarHeader,
  SubSidebarContent,
  SubSidebarGroup,
  SubSidebarGroupContent,
  SubSidebarGroupLabel,
} from "@/components/ui/sub-sidebar"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import {
  ConversationDetailsProfile,
  ConversationDetailsProfileSkeleton,
} from "@/features/conversations/components/conversation-details-profile"
import { ConversationDetailsMemberMenu } from "@/features/conversations/components/conversation-details-member-menu"
import { useSyncConversation } from "@/features/conversations/hooks/use-sync-conversation"
import { cn } from "cn"

type ConversationDetailsProps = Omit<
  React.ComponentProps<typeof SubSidebar>,
  "side" | "onClose" | "children"
> & {
  conversationId: string
  onClose: () => void
}

export function ConversationDetails({
  conversationId,
  onClose,
  className,
  style,
  ...props
}: ConversationDetailsProps) {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const {
    conversation,
    conversationMe,
    canManageInvites,
    canLeave,
    canDelete,
    openInvites,
    requestLeave,
    requestDelete,
  } = useConversationActions()

  const isPendingActions =
    conversation === undefined ||
    conversation.state === "pending" ||
    conversationMe === undefined ||
    conversationMe.state === "pending"
  const canShowMore = canLeave || canDelete
  const canShowActions = canManageInvites || canShowMore

  useSyncConversation(conversationId)

  return (
    <SubSidebar
      side="right"
      className={cn(
        "h-full [--sidebar-width:min(22.5rem,50cqw)] @max-2xl:[--sidebar-width:100cqw] @max-2xl:*:data-[slot=sub-sidebar-container]:border-l-0 @max-2xl:*:data-[slot=sub-sidebar-container]:transition-none @max-2xl:*:data-[slot=sub-sidebar-gap]:transition-none",
        className
      )}
      style={style}
      {...props}
    >
      <SubSidebarHeader className="shrink-0 flex-row items-center gap-2 border-b p-4">
        <Button
          variant="ghost"
          size="icon-sm"
          className="cursor-pointer"
          onClick={onClose}
        >
          <XIcon />
        </Button>
        <h2 className="text-base font-medium text-foreground">Details</h2>
      </SubSidebarHeader>

      <SubSidebarContent ref={viewportRef} className="text-sm">
        <SubSidebarGroup className="px-4 py-6 text-center">
          <SubSidebarGroupContent>
            {conversation === undefined || conversation.state === "pending" ? (
              <ConversationDetailsProfileSkeleton />
            ) : conversation.state === "ready" ? (
              <ConversationDetailsProfile
                conversation={conversation}
                actions={
                  isPendingActions ? (
                    <div className="flex items-center justify-center gap-2">
                      <Skeleton className="h-8 w-20 rounded-md" />
                      <Skeleton className="h-8 w-20 rounded-md" />
                    </div>
                  ) : canShowActions ? (
                    <div className="flex items-center justify-center gap-2">
                      {canManageInvites && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="lg"
                          className="cursor-pointer gap-1.5 px-3"
                          onClick={openInvites}
                        >
                          <Link2 />
                          Invite
                        </Button>
                      )}
                      {canShowMore && (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                type="button"
                                variant="secondary"
                                size="lg"
                                className="cursor-pointer gap-1.5 px-3"
                                aria-label="More conversation actions"
                              />
                            }
                          >
                            <MoreHorizontal />
                            More
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            side="bottom"
                            className="w-auto"
                          >
                            {canLeave && (
                              <DropdownMenuItem
                                variant="destructive"
                                className="cursor-pointer whitespace-nowrap"
                                onClick={requestLeave}
                              >
                                <LogOut />
                                Leave
                              </DropdownMenuItem>
                            )}
                            {canLeave && canDelete && <DropdownMenuSeparator />}
                            {canDelete && (
                              <DropdownMenuItem
                                variant="destructive"
                                className="cursor-pointer whitespace-nowrap"
                                onClick={requestDelete}
                              >
                                <Trash2 />
                                Delete
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  ) : null
                }
              />
            ) : null}
          </SubSidebarGroupContent>
        </SubSidebarGroup>

        <SubSidebarGroup className="border-t px-4 pt-0 pb-3">
          <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-2 bg-sidebar px-4 py-2">
            <SubSidebarGroupLabel render={<h3 />}>Members</SubSidebarGroupLabel>
          </div>
          <SubSidebarGroupContent>
            <ConversationDetailsMemberMenu
              key={conversationId}
              conversationId={conversationId}
              viewportRef={viewportRef}
            />
          </SubSidebarGroupContent>
        </SubSidebarGroup>
      </SubSidebarContent>
    </SubSidebar>
  )
}
