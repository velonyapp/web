"use client"

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react"

type UseIntersectionOptions = {
  viewportRef: RefObject<Element | null>
  targetId: string | undefined
  onIntersection?: (entry: IntersectionObserverEntry) => void
  onIntersectionEnter?: (entry: IntersectionObserverEntry) => void
  onIntersectionExit?: (entry: IntersectionObserverEntry) => void
  rootMargin?: string
  threshold?: number
}

export function useIntersection<T extends Element = HTMLDivElement>({
  viewportRef,
  targetId,
  onIntersection,
  onIntersectionEnter,
  onIntersectionExit,
  rootMargin = "0px",
  threshold = 0,
}: UseIntersectionOptions) {
  const targetRef = useRef<T>(null)
  const callbacksRef = useRef({
    onIntersection,
    onIntersectionEnter,
    onIntersectionExit,
  })

  useLayoutEffect(() => {
    callbacksRef.current = {
      onIntersection,
      onIntersectionEnter,
      onIntersectionExit,
    }
  }, [onIntersection, onIntersectionEnter, onIntersectionExit])

  useEffect(() => {
    const viewport = viewportRef.current
    const target = targetRef.current

    if (!viewport || !target) {
      return
    }

    let wasIntersecting: boolean | undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (targetRef.current !== target) return

        for (const entry of entries) {
          const { onIntersection, onIntersectionEnter, onIntersectionExit } =
            callbacksRef.current

          if (entry.isIntersecting) {
            if (wasIntersecting === false) {
              onIntersectionEnter?.(entry)
            }

            onIntersection?.(entry)
          } else if (wasIntersecting === true) {
            onIntersectionExit?.(entry)
          }

          wasIntersecting = entry.isIntersecting
        }
      },
      {
        root: viewport,
        rootMargin,
        threshold,
      }
    )

    observer.observe(target)

    return () => observer.disconnect()
  }, [viewportRef, targetId, rootMargin, threshold])

  return targetRef
}
