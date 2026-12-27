export default function SettingsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="h-full overflow-y-auto chat-scrollbar">
      <div className="mx-auto w-full max-w-2xl px-6 pt-14 pb-12">{children}</div>
    </div>
  )
}
