import Link from "next/link"

import { OnboardingCard } from "@/features/onboarding/components/onboarding-card"
import { OnboardingSignupForm } from "@/features/onboarding/components/onboarding-signup-form"

export default function SignupPage() {
  return (
    <OnboardingCard
      title="Create your account"
      footer={
        <>
          Already have an account? <Link href="/onboarding/signin">Sign in</Link>
        </>
      }
    >
      <OnboardingSignupForm />
    </OnboardingCard>
  )
}
