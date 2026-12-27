"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

export function useRedirect(condition: boolean, href: string) {
  const router = useRouter()

  React.useEffect(() => {
    if (condition) {
      router.replace(href)
    }
  }, [condition, href, router])
}
