import type { ReactNode } from "react"

import { FieldDescription, FieldGroup } from "@/components/ui/field"
import { OnboardingSocial } from "@/features/onboarding/components/onboarding-social"

type OnboardingShellProps = {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
  showSocial?: boolean
}

export function OnboardingShell({
  title,
  description,
  children,
  footer,
  showSocial = true,
}: OnboardingShellProps) {
  return (
    <FieldGroup className="gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
      {showSocial && <OnboardingSocial />}
      {footer && (
        <FieldDescription className="text-center">{footer}</FieldDescription>
      )}
    </FieldGroup>
  )
}
