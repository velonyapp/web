import type { ReactNode } from "react"

import { OnboardingArtwork } from "@/features/onboarding/components/onboarding-artwork"
import { OnboardingSocial } from "@/features/onboarding/components/onboarding-social"
import { Card, CardContent } from "@/components/ui/card"
import { FieldDescription, FieldGroup } from "@/components/ui/field"

type OnboardingCardProps = {
  title: string
  children: ReactNode
  footer: ReactNode
}

export function OnboardingCard({ title, children, footer }: OnboardingCardProps) {
  return (
    <Card className="overflow-hidden p-0">
      <CardContent className="grid p-0 md:grid-cols-2">
        <div className="p-6 md:p-8">
          <FieldGroup>
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold">{title}</h1>
            </div>
            {children}
            <OnboardingSocial />
            <FieldDescription className="text-center">
              {footer}
            </FieldDescription>
          </FieldGroup>
        </div>
        <OnboardingArtwork />
      </CardContent>
    </Card>
  )
}
