"use client"

import * as React from "react"
import { Link2, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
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
  ConversationDetailsDescription,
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
  const { conversation, canUpdate, canManageInvites, openInvites } =
    useConversationActions()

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
              <ConversationDetailsProfile conversation={conversation} />
            ) : null}
          </SubSidebarGroupContent>
        </SubSidebarGroup>

        {conversation?.state === "ready" &&
          (conversation.description.trim().length > 0 || canUpdate) && (
            <SubSidebarGroup className="px-4 pt-0 pb-4">
              <SubSidebarGroupContent>
                <ConversationDetailsDescription conversation={conversation} />
              </SubSidebarGroupContent>
            </SubSidebarGroup>
          )}

        <SubSidebarGroup className="border-t px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <SubSidebarGroupLabel render={<h3 />}>Members</SubSidebarGroupLabel>
            {canManageInvites && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="cursor-pointer text-muted-foreground hover:text-foreground"
                onClick={openInvites}
              >
                <Link2 />
                Invite
              </Button>
            )}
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
