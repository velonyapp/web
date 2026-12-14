import type { ReactNode } from "react"
import Link from "next/link"

import { FieldDescription } from "@/components/ui/field"

export default function OnboardingLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-2 md:p-6">
      <div className="flex w-full max-w-sm flex-col gap-6 md:max-w-4xl">
        {children}
        <FieldDescription className="px-6 text-center">
          By clicking continue, you agree to our{" "}
          <Link href="/terms">Terms of Service</Link> and{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </FieldDescription>
      </div>
    </div>
  )
}
