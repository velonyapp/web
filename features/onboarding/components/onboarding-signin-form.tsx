"use client"

import type { SubmitEvent } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function OnboardingSigninForm() {
  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    // TODO: Submit credentials to your signin API.
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="identifier">Username or Email</FieldLabel>
          <Input
            id="identifier"
            name="identifier"
            type="text"
            placeholder="johndoe or john@example.com"
            autoComplete="username"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
          />
        </Field>
        <Field>
          <Button type="submit" className="cursor-pointer">
            Sign In
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
