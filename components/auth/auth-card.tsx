import type { ReactNode } from "react"

import { AuthArtwork } from "@/components/auth/auth-artwork"
import { AuthSocial } from "@/components/auth/auth-social"
import { Card, CardContent } from "@/components/ui/card"
import { FieldDescription, FieldGroup } from "@/components/ui/field"

type AuthCardProps = {
  title: string
  children: ReactNode
  footer: ReactNode
}

export function AuthCard({ title, children, footer }: AuthCardProps) {
  return (
    <Card className="overflow-hidden p-0">
      <CardContent className="grid p-0 md:grid-cols-2">
        <div className="p-6 md:p-8">
          <FieldGroup>
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold">{title}</h1>
            </div>
            {children}
            <AuthSocial />
            <FieldDescription className="text-center">
              {footer}
            </FieldDescription>
          </FieldGroup>
        </div>
        <AuthArtwork />
      </CardContent>
    </Card>
  )
}
