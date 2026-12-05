import Link from "next/link"

import { AuthCard } from "@/components/auth/auth-card"
import { SigninForm } from "@/components/auth/signin-form"

export default function SigninPage() {
  return (
    <AuthCard
      title="Sign in to your account"
      footer={
        <>
          Don&apos;t have an account? <Link href="/signup">Sign up</Link>
        </>
      }
    >
      <SigninForm />
    </AuthCard>
  )
}
