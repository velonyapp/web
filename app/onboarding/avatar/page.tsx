import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { OnboardingAvatarForm } from "@/features/onboarding/components/onboarding-avatar-form"
import { getSafeRedirectPath } from "@/lib/invites"

type AvatarPageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

export default async function OnboardingAvatarPage({
  searchParams,
}: AvatarPageProps) {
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

  return <OnboardingAvatarForm nextPath={nextPath} />
}
