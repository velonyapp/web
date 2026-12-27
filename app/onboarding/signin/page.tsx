import Link from "next/link"

import { OnboardingShell } from "@/features/onboarding/components/onboarding-shell"
import { OnboardingSigninForm } from "@/features/onboarding/components/onboarding-signin-form"
import { getSafeRedirectPath } from "@/lib/invites"

type SigninPageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

export default async function SigninPage({ searchParams }: SigninPageProps) {
  const { next } = await searchParams
  const rawNext = Array.isArray(next) ? next[0] : next
  const nextPath = getSafeRedirectPath(rawNext)
  const signupHref =
    nextPath !== "/"
      ? `/onboarding/signup?next=${encodeURIComponent(nextPath)}`
      : "/onboarding/signup"

  return (
    <OnboardingShell
      title="Sign in to your account"
      description="Welcome back. Enter your details to continue."
      footer={
        <>
          Don&apos;t have an account? <Link href={signupHref}>Sign up</Link>
        </>
      }
    >
      <OnboardingSigninForm nextPath={nextPath} />
    </OnboardingShell>
  )
}
