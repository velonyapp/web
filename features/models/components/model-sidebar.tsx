"use client"

import * as React from "react"
import { Search, X } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { ModelSidebarMenu } from "@/features/models/components/model-sidebar-menu"
import { NewModelButton } from "@/features/models/components/new-model-button"

export function ModelSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const [search, setSearch] = React.useState("")

  return (
    <Sidebar collapsible="none" className="min-w-0 flex-1" {...props}>
      <SidebarHeader className="gap-3.5 border-b p-4">
        <div className="flex w-full items-center justify-between">
          <div className="text-base font-medium text-foreground">Models</div>
          <SidebarTrigger className="cursor-pointer" />
        </div>

        <div className="flex items-center gap-1.5">
          <InputGroup className="h-8 flex-1">
            <InputGroupAddon align="inline-start">
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search"
              aria-label="Search models"
              className="h-full"
            />
            {search && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label="Clear search"
                  className="cursor-pointer text-muted-foreground hover:text-foreground"
                  onClick={() => setSearch("")}
                >
                  <X />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <NewModelButton variant="sidebar-create" />
        </div>
      </SidebarHeader>

      <SidebarContent ref={viewportRef}>
        <ModelSidebarMenu
          viewportRef={viewportRef}
          search={search}
          onClearSearch={() => setSearch("")}
        />
      </SidebarContent>
    </Sidebar>
  )
}
