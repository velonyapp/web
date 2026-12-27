"use client"

import { useEffect } from "react"

export function ViewportProvider() {
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return

    const root = document.documentElement

    const update = () => {
      if (vv.scale > 1.01) return

      root.style.setProperty("--app-height", `${vv.height}px`)

      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0)
      }
    }

    update()
    vv.addEventListener("resize", update)
    vv.addEventListener("scroll", update)

    return () => {
      vv.removeEventListener("resize", update)
      vv.removeEventListener("scroll", update)
      root.style.removeProperty("--app-height")
    }
  }, [])

  return null
}
