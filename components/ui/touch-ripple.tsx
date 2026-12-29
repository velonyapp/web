"use client"

import * as React from "react"

type Ripple = {
  id: number
  x: number
  y: number
  size: number
  fading: boolean
}

export function TouchRipple() {
  const containerRef = React.useRef<HTMLSpanElement>(null)
  const [ripples, setRipples] = React.useState<Ripple[]>([])
  const nextIdRef = React.useRef(0)

  React.useEffect(() => {
    const parent = containerRef.current?.parentElement
    if (!parent) return

    let activeId: number | null = null
    let startX = 0
    let startY = 0

    function fadeActive() {
      if (activeId === null) return
      const id = activeId
      activeId = null
      setRipples((prev) =>
        prev.map((r) => (r.id === id ? { ...r, fading: true } : r))
      )
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 280)
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.pointerType !== "touch") return

      const rect = parent!.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const radius = Math.hypot(
        Math.max(x, rect.width - x),
        Math.max(y, rect.height - y)
      )

      startX = event.clientX
      startY = event.clientY

      const id = ++nextIdRef.current
      activeId = id
      setRipples((prev) => [
        ...prev,
        { id, x, y, size: radius * 2, fading: false },
      ])
    }

    function handlePointerMove(event: PointerEvent) {
      if (activeId === null) return
      if (
        Math.hypot(event.clientX - startX, event.clientY - startY) > 8
      ) {
        fadeActive()
      }
    }

    parent.addEventListener("pointerdown", handlePointerDown)
    parent.addEventListener("pointermove", handlePointerMove)
    parent.addEventListener("pointerup", fadeActive)
    parent.addEventListener("pointercancel", fadeActive)

    return () => {
      parent.removeEventListener("pointerdown", handlePointerDown)
      parent.removeEventListener("pointermove", handlePointerMove)
      parent.removeEventListener("pointerup", fadeActive)
      parent.removeEventListener("pointercancel", fadeActive)
    }
  }, [])

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          style={{
            left: ripple.x - ripple.size / 2,
            top: ripple.y - ripple.size / 2,
            width: ripple.size,
            height: ripple.size,
            animation:
              "touch-ripple-expand 450ms cubic-bezier(0.2, 0, 0, 1) forwards",
          }}
          className={
            ripple.fading
              ? "pointer-events-none absolute rounded-full bg-current/15 opacity-0 transition-opacity duration-250 ease-out"
              : "pointer-events-none absolute rounded-full bg-current/15 opacity-100 transition-opacity duration-250 ease-out"
          }
        />
      ))}
    </span>
  )
}
