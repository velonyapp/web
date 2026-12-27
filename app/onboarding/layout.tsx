import type { ReactNode } from "react"
import Link from "next/link"

import { VelonYIcon, VelonYWordmark } from "@/components/brand/velony-logo"
import { FieldDescription } from "@/components/ui/field"
import { OnboardingArtwork } from "@/features/onboarding/components/onboarding-artwork"

export default function OnboardingLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="grid h-full w-full overflow-hidden bg-background lg:grid-cols-[minmax(440px,45%)_1fr]">
      <div className="h-full min-h-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex min-h-full flex-col justify-between gap-6 px-6 py-5 sm:px-10 sm:py-6 lg:px-12 lg:py-7">
          <header className="flex items-center">
            <Link
              href="/"
              aria-label="VelonY"
              className="inline-flex items-center gap-2 text-foreground transition-opacity hover:opacity-85"
            >
              <VelonYIcon aria-hidden="true" className="size-7 shrink-0" />
              <VelonYWordmark aria-hidden="true" className="h-5 w-auto" />
            </Link>
          </header>

          <main className="mx-auto w-full max-w-sm">{children}</main>

          <footer className="mx-auto w-full max-w-sm">
            <FieldDescription className="text-center lg:text-left">
              By clicking continue, you agree to our{" "}
              <Link href="/terms">Terms of Service</Link> and{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </FieldDescription>
          </footer>
        </div>
      </div>

      <div className="hidden h-full min-h-0 p-3 lg:block xl:p-4">
        <OnboardingArtwork className="h-full w-full rounded-2xl ring-1 ring-black/10 xl:rounded-3xl dark:ring-white/10" />
      </div>
    </div>
  )
}
