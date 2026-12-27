import { SidebarOpenTrigger } from "@/features/app/sidebar-open-trigger"

export default function SettingsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="h-full overflow-y-auto chat-scrollbar">
      <div className="sticky top-0 z-10 flex items-center bg-background/80 px-4 py-3 backdrop-blur-sm empty:hidden">
        <SidebarOpenTrigger />
      </div>
      <div className="mx-auto w-full max-w-2xl px-6 pt-8 pb-12">{children}</div>
    </div>
  )
}
