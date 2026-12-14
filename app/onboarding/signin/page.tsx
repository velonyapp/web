import Link from "next/link"

import { OnboardingCard } from "@/features/onboarding/components/onboarding-card"
import { OnboardingSigninForm } from "@/features/onboarding/components/onboarding-signin-form"

export default function SigninPage() {
  return (
    <OnboardingCard
      title="Sign in to your account"
      footer={
        <>
          Don&apos;t have an account? <Link href="/onboarding/signup">Sign up</Link>
        </>
      }
    >
      <OnboardingSigninForm />
    </OnboardingCard>
  )
}
