import Link from "next/link"

import { OnboardingShell } from "@/features/onboarding/components/onboarding-shell"
import { OnboardingSignupForm } from "@/features/onboarding/components/onboarding-signup-form"
import { getSafeRedirectPath } from "@/lib/invites"

type SignupPageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { next } = await searchParams
  const rawNext = Array.isArray(next) ? next[0] : next
  const nextPath = getSafeRedirectPath(rawNext)
  const signinHref =
    nextPath !== "/"
      ? `/onboarding/signin?next=${encodeURIComponent(nextPath)}`
      : "/onboarding/signin"

  return (
    <OnboardingShell
      title="Create your account"
      description="Get started building, sharing, and chatting with AI agents."
      footer={
        <>
          Already have an account? <Link href={signinHref}>Sign in</Link>
        </>
      }
    >
      <OnboardingSignupForm nextPath={nextPath} />
    </OnboardingShell>
  )
}
