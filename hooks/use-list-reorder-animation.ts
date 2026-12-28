"use client"

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react"

type UseListReorderAnimationOptions = {
  itemIds: readonly string[]
  viewportRef?: RefObject<HTMLElement | null>
  resetKey?: string
  duration?: number
  easing?: string
}

const DEFAULT_DURATION = 260
const DEFAULT_EASING = "cubic-bezier(0.2, 0, 0, 1)"

export function useListReorderAnimation<T extends HTMLElement = HTMLUListElement>({
  itemIds,
  viewportRef,
  resetKey = "",
  duration = DEFAULT_DURATION,
  easing = DEFAULT_EASING,
}: UseListReorderAnimationOptions) {
  const listRef = useRef<T | null>(null)
  const prevOffsetsRef = useRef<Map<string, number>>(new Map())
  const prevResetKeyRef = useRef(resetKey)
  const hasMeasuredRef = useRef(false)
  const animationsRef = useRef<Map<string, Animation>>(new Map())

  const orderKey = itemIds.join("\0")

  useEffect(() => {
    const animations = animationsRef.current
    return () => {
      for (const animation of animations.values()) {
        animation.cancel()
      }
      animations.clear()
    }
  }, [])

  useLayoutEffect(() => {
    const container = listRef.current
    if (!container) {
      prevOffsetsRef.current.clear()
      hasMeasuredRef.current = false
      prevResetKeyRef.current = resetKey
      return
    }

    const elements = container.querySelectorAll<HTMLElement>("[data-flip-id]")
    const nextOffsets = new Map<string, number>()
    const elementById = new Map<string, HTMLElement>()

    for (const el of elements) {
      const id = el.dataset.flipId
      if (!id) continue
      nextOffsets.set(id, el.offsetTop)
      elementById.set(id, el)
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const shouldSkipAnimation =
      !hasMeasuredRef.current ||
      prevResetKeyRef.current !== resetKey ||
      prefersReducedMotion

    if (shouldSkipAnimation) {
      for (const [id, animation] of animationsRef.current) {
        animation.cancel()
        const el = elementById.get(id)
        if (el) el.style.zIndex = ""
      }
      animationsRef.current.clear()
      prevOffsetsRef.current = nextOffsets
      prevResetKeyRef.current = resetKey
      hasMeasuredRef.current = true
      return
    }

    const viewport = viewportRef?.current
    const viewTop = viewport ? viewport.scrollTop - viewport.clientHeight : null
    const viewBottom = viewport
      ? viewport.scrollTop + viewport.clientHeight * 2
      : null

    for (const [id, el] of elementById) {
      const prevTop = prevOffsetsRef.current.get(id)
      const nextTop = nextOffsets.get(id)

      if (prevTop === undefined || nextTop === undefined) {
        continue
      }

      let currentY = 0
      const activeAnimation = animationsRef.current.get(id)
      if (activeAnimation) {
        if (activeAnimation.playState === "running") {
          const transform = getComputedStyle(el).transform
          if (transform && transform !== "none") {
            currentY = new DOMMatrix(transform).m42
          }
        }
        activeAnimation.cancel()
        animationsRef.current.delete(id)
        el.style.zIndex = ""
      }

      const deltaY = prevTop + currentY - nextTop
      if (Math.abs(deltaY) < 0.5) {
        continue
      }

      if (viewTop !== null && viewBottom !== null) {
        const height = el.offsetHeight
        const startTop = prevTop + currentY
        const startOutsideTop = startTop + height < viewTop
        const endOutsideTop = nextTop + height < viewTop
        const startOutsideBottom = startTop > viewBottom
        const endOutsideBottom = nextTop > viewBottom

        if (
          (startOutsideTop && endOutsideTop) ||
          (startOutsideBottom && endOutsideBottom)
        ) {
          continue
        }
      }

      if (typeof el.animate !== "function") {
        continue
      }

      if (deltaY > 0) {
        el.style.zIndex = "10"
      }

      const animation = el.animate(
        [
          { transform: `translateY(${deltaY}px)` },
          { transform: "translateY(0px)" },
        ],
        {
          duration,
          easing,
        }
      )

      animationsRef.current.set(id, animation)

      const cleanup = () => {
        if (animationsRef.current.get(id) === animation) {
          animationsRef.current.delete(id)
          el.style.zIndex = ""
        }
      }

      animation.onfinish = cleanup
      animation.oncancel = cleanup
    }

    prevOffsetsRef.current = nextOffsets
    prevResetKeyRef.current = resetKey
    hasMeasuredRef.current = true
  }, [orderKey, resetKey, viewportRef, duration, easing])

  return listRef
}
