import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { OnboardingEmailForm } from "@/features/onboarding/components/onboarding-email-form"
import { getSafeRedirectPath } from "@/lib/invites"

type EmailPageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

export default async function OnboardingEmailPage({
  searchParams,
}: EmailPageProps) {
  const [{ next }, cookieStore] = await Promise.all([searchParams, cookies()])
  const rawNext = Array.isArray(next) ? next[0] : next
  const nextPath = getSafeRedirectPath(rawNext)

  const isAuthenticated = Boolean(
    cookieStore.get("accessToken")?.value ||
      cookieStore.get("refreshToken")?.value
  )

  if (!isAuthenticated) {
    const signinHref =
      nextPath !== "/"
        ? `/onboarding/signin?next=${encodeURIComponent(nextPath)}`
        : "/onboarding/signin"
    redirect(signinHref)
  }

  return <OnboardingEmailForm nextPath={nextPath} />
}
