"use client"

import * as React from "react"
import { Link2, LogOut, MoreHorizontal, Plus, Trash2, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
} from "@/components/ui/sub-sidebar"
import { useConversationActions } from "@/features/conversations/components/conversation-actions-provider"
import { ConversationDetailsAgentMenu } from "@/features/conversations/components/conversation-details-agent-menu"
import {
  ConversationDetailsProfile,
  ConversationDetailsProfileSkeleton,
} from "@/features/conversations/components/conversation-details-profile"
import { ConversationDetailsMemberMenu } from "@/features/conversations/components/conversation-details-member-menu"
import { useSyncConversation } from "@/features/conversations/hooks/use-sync-conversation"
import { cn } from "cn"

type MembersTab = "users" | "agents"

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
  const [membersTab, setMembersTab] = React.useState<MembersTab>("users")
  const {
    conversation,
    conversationMe,
    canManageInvites,
    canManageAgents,
    canLeave,
    canDelete,
    openInvites,
    openAddAgent,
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
          size="icon-lg"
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
          <Tabs
            value={membersTab}
            onValueChange={(nextValue) =>
              setMembersTab(nextValue as MembersTab)
            }
            className="gap-0"
          >
            <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-2 bg-sidebar px-4 py-2.5">
              <TabsList className="inline-flex h-auto! w-fit rounded-md border border-border bg-background p-0.5 text-xs">
                <TabsTrigger
                  value="users"
                  className="h-auto cursor-pointer rounded border-0 bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground data-active:bg-secondary! data-active:text-foreground dark:data-active:border-transparent! dark:data-active:bg-secondary!"
                >
                  Users
                </TabsTrigger>
                <TabsTrigger
                  value="agents"
                  className="h-auto cursor-pointer rounded border-0 bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground data-active:bg-secondary! data-active:text-foreground dark:data-active:border-transparent! dark:data-active:bg-secondary!"
                >
                  Agents
                </TabsTrigger>
              </TabsList>

              {membersTab === "agents" && canManageAgents && (
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  onClick={openAddAgent}
                >
                  <Plus className="size-3" />
                  Add
                </button>
              )}
            </div>

            <SubSidebarGroupContent>
              {membersTab === "users" ? (
                <ConversationDetailsMemberMenu
                  key={`${conversationId}:users`}
                  conversationId={conversationId}
                  viewportRef={viewportRef}
                />
              ) : (
                <ConversationDetailsAgentMenu
                  key={`${conversationId}:agents`}
                  conversationId={conversationId}
                  viewportRef={viewportRef}
                />
              )}
            </SubSidebarGroupContent>
          </Tabs>
        </SubSidebarGroup>
      </SubSidebarContent>
    </SubSidebar>
  )
}
