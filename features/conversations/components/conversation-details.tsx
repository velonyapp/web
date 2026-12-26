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
import {
  ConversationDetailsProfile,
  ConversationDetailsProfileSkeleton,
} from "@/features/conversations/components/conversation-details-profile"
import { ConversationDetailsMemberMenu } from "@/features/conversations/components/conversation-details-member-menu"
import { ConversationInvitesDialog } from "@/features/conversations/components/conversation-invites-dialog"
import { useConversation } from "@/features/conversations/hooks/use-conversation"
import { useConversationMe } from "@/features/conversations/hooks/use-conversation-me"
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
  const [invitesOpen, setInvitesOpen] = React.useState(false)

  const { data: conversation } = useConversation(conversationId)
  const { data: conversationMe } = useConversationMe(conversationId)

  const canManageInvites =
    conversationMe?.state === "ready" &&
    (conversationMe.role === "owner" || conversationMe.role === "admin")

  useSyncConversation(conversationId)

  return (
    <SubSidebar
      side="right"
      className={cn(
        "h-dvh [--sidebar-width:min(22.5rem,50cqw)] @max-2xl:[--sidebar-width:100cqw] @max-2xl:*:data-[slot=sub-sidebar-container]:border-l-0 @max-2xl:*:data-[slot=sub-sidebar-container]:transition-none @max-2xl:*:data-[slot=sub-sidebar-gap]:transition-none",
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

        <SubSidebarGroup className="border-t px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <SubSidebarGroupLabel render={<h3 />}>Members</SubSidebarGroupLabel>
            {canManageInvites && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="cursor-pointer text-muted-foreground hover:text-foreground"
                onClick={() => setInvitesOpen(true)}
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

      {canManageInvites && (
        <ConversationInvitesDialog
          conversationId={conversationId}
          open={invitesOpen}
          onOpenChange={setInvitesOpen}
        />
      )}
    </SubSidebar>
  )
}
