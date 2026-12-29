"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LogOutIcon,
  PaletteIcon,
  ShieldIcon,
  UserRoundIcon,
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { FieldError } from "@/components/ui/field"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { useLogout } from "@/features/settings/hooks/use-logout"

export function SettingsSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const logoutMutation = useLogout()
  const [signOutOpen, setSignOutOpen] = React.useState(false)
  const [signOutError, setSignOutError] = React.useState<string | null>(null)

  function handleNavigate() {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  function handleSignOutOpenChange(nextOpen: boolean) {
    if (logoutMutation.isPending && !nextOpen) {
      return
    }
    setSignOutError(null)
    setSignOutOpen(nextOpen)
  }

  async function handleConfirmSignOut() {
    setSignOutError(null)
    try {
      await logoutMutation.mutateAsync()
    } catch (error) {
      setSignOutError(
        error instanceof Error
          ? error.message
          : "Failed to sign out. Please try again."
      )
    }
  }

  return (
    <>
      <Sidebar collapsible="none" className="min-w-0 flex-1" {...props}>
        <SidebarHeader className="gap-3.5 border-b p-4">
          <div className="flex w-full items-center justify-between">
            <div className="text-base font-medium text-foreground">
              Settings
            </div>
            <SidebarTrigger className="cursor-pointer" />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/settings/account" />}
                    onClick={handleNavigate}
                    isActive={pathname === "/settings/account"}
                  >
                    <UserRoundIcon />
                    <span>Account</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/settings/security" />}
                    onClick={handleNavigate}
                    isActive={pathname === "/settings/security"}
                  >
                    <ShieldIcon />
                    <span>Security</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/settings/appearance" />}
                    onClick={handleNavigate}
                    isActive={pathname === "/settings/appearance"}
                  >
                    <PaletteIcon />
                    <span>Appearance</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                className="cursor-pointer hover:text-destructive focus-visible:text-destructive"
                onClick={() => setSignOutOpen(true)}
              >
                <LogOutIcon />
                <span>Sign out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <AlertDialog open={signOutOpen} onOpenChange={handleSignOutOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out?</AlertDialogTitle>
            <AlertDialogDescription>
              You will be signed out of your current session.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {signOutError && <FieldError role="alert">{signOutError}</FieldError>}
          <AlertDialogFooter>
            <AlertDialogCancel
              className="cursor-pointer"
              disabled={logoutMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="cursor-pointer"
              disabled={logoutMutation.isPending}
              onClick={() => void handleConfirmSignOut()}
            >
              {logoutMutation.isPending ? "Signing out..." : "Sign out"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
