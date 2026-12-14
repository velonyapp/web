"use client"

import { useId, type PointerEvent, type ReactNode } from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useMotionValueEvent,
  type MotionValue,
  type Transition,
} from "motion/react"

const loop: Transition = {
  ease: "easeInOut",
  repeat: Infinity,
}

function floating(
  reduced: boolean,
  x: number,
  y: number,
  duration: number,
  delay = 0
) {
  return {
    initial: false as const,
    animate: reduced
      ? { x: 0, y: 0 }
      : { x: [0, x, 0, -x, 0], y: [0, -y, 0, y, 0] },
    transition: reduced ? { duration: 0 } : { ...loop, duration, delay },
  }
}

function pulsing(reduced: boolean, minimum: number, duration: number) {
  return {
    initial: false as const,
    animate: { opacity: reduced ? 1 : [1, minimum, 1] },
    transition: reduced ? { duration: 0 } : { ...loop, duration },
  }
}

type Point = { x: number; y: number }

const repulsionSpring = {
  stiffness: 75,
  damping: 15,
  mass: 0.9,
}

type RepellingGroupProps = {
  children: ReactNode
  pointer: MotionValue<Point | null>
  center: readonly [number, number]
  radius: number
  maxOffset?: number
  reduced: boolean
}

// Original radial repulsion, with a larger travel allowance and softer springs.
// Recompute the direction on every pointer update; no retained direction.
function getRepulsionTarget(
  point: Point | null,
  center: readonly [number, number],
  radius: number,
  maxOffset: number,
): Point {
  if (!point) return { x: 0, y: 0 }

  const dx = center[0] - point.x
  const dy = center[1] - point.y
  const distance = Math.hypot(dx, dy)
  const falloff = Math.max(0, 1 - distance / radius)
  const amount = (maxOffset * falloff ** 2) / Math.max(distance, 18)

  return { x: dx * amount, y: dy * amount }
}

function RepellingGroup({
  children,
  pointer,
  center,
  radius,
  maxOffset = 64,
  reduced,
}: RepellingGroupProps) {
  const x = useSpring(0, repulsionSpring)
  const y = useSpring(0, repulsionSpring)

  useMotionValueEvent(pointer, "change", (point) => {
    const target = getRepulsionTarget(
      reduced ? null : point,
      center,
      radius,
      maxOffset,
    )

    x.set(target.x)
    y.set(target.y)
  })

  return (
    <motion.g style={{ x: reduced ? 0 : x, y: reduced ? 0 : y }}>
      {children}
    </motion.g>
  )
}

export function OnboardingArtwork() {
  const id = useId()
  const reduced = useReducedMotion() === true
  const paint = (name: string) => `url(#${id}-${name})`
  const pointer = useMotionValue<Point | null>(null)

  function resetPointer() {
    pointer.set(null)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === "touch") {
      resetPointer()
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const scale = Math.min(rect.width / 600, rect.height / 800)
    const left = rect.left + (rect.width - 600 * scale) / 2
    const top = rect.top + (rect.height - 800 * scale) / 2

    pointer.set({
      x: (event.clientX - left) / scale,
      y: (event.clientY - top) / scale,
    })
  }

  const interaction = { pointer, reduced }

  return (
    <div
      aria-hidden="true"
      className="relative hidden overflow-hidden bg-[#1b1425] md:block"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
    >
      <svg
        viewBox="0 0 600 800"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`${id}-background`} cx="50%" cy="48%" r="64%">
            <stop stopColor="#48264d" />
            <stop offset=".45" stopColor="#281b38" />
            <stop offset="1" stopColor="#1b1425" />
          </radialGradient>
          <linearGradient id={`${id}-wave`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#a657a2" stopOpacity=".26" />
            <stop offset="1" stopColor="#352451" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${id}-halo`}>
            <stop stopColor="#c376b8" stopOpacity=".32" />
            <stop offset="1" stopColor="#9468c7" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="600" height="800" fill={paint("background")} />
        <motion.g {...pulsing(reduced, 0.65, 9)}>
          <ellipse cx="300" cy="410" rx="265" ry="280" fill={paint("halo")} />
        </motion.g>
        <path d="M390 0C400 90 492 157 600 184V0Z" fill={paint("wave")} />
        <path d="M0 694C168 738 214 846 430 800H0Z" fill={paint("wave")} />
        <path d="M600 641C542 742 418 805 266 800H600Z" fill={paint("wave")} />
      </svg>
      <svg
        viewBox="0 0 600 800"
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 size-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`${id}-tile`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#644367" />
            <stop offset=".48" stopColor="#35233f" />
            <stop offset="1" stopColor="#262441" />
          </linearGradient>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#e998ce" />
            <stop offset=".55" stopColor="#9c78bd" stopOpacity=".35" />
            <stop offset="1" stopColor="#827ce1" />
          </linearGradient>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#76517d" stopOpacity=".72" />
            <stop offset="1" stopColor="#30253e" stopOpacity=".92" />
          </linearGradient>
          <linearGradient id={`${id}-orbit`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#c97aab" stopOpacity=".16" />
            <stop offset=".5" stopColor="#d887d3" />
            <stop offset="1" stopColor="#756bd0" stopOpacity=".3" />
          </linearGradient>
          <filter id={`${id}-shadow`} x="-50%" y="-50%" width="200%" height="220%">
            <feDropShadow dx="0" dy="16" stdDeviation="18" floodColor="#090612" floodOpacity=".52" />
          </filter>
          <filter id={`${id}-glow`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        <motion.g {...pulsing(reduced, 0.72, 8)}>
          <ellipse
            cx="300"
            cy="410"
            rx="250"
            ry="105"
            transform="rotate(-24 300 410)"
            stroke={paint("orbit")}
            strokeWidth="10"
            opacity=".48"
            filter={paint("glow")}
          />
          <ellipse
            cx="300"
            cy="410"
            rx="250"
            ry="105"
            transform="rotate(-24 300 410)"
            stroke={paint("orbit")}
            strokeWidth="2"
          />
        </motion.g>

        <RepellingGroup {...interaction} center={[127, 290]} radius={160} maxOffset={76}>
          <motion.g {...floating(reduced, -5, 12, 7.5, 0.2)}>
            <g transform="translate(77 240) rotate(-11 50 50)" filter={paint("shadow")}>
              <rect width="100" height="100" rx="25" fill={paint("glass")} stroke="#c28acb" strokeOpacity=".5" />
              <g stroke="#e5c3e9" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="50" cy="36" r="9" />
                <path d="M33 66v-5a17 17 0 0 1 34 0v5ZM31 34a7 7 0 0 0 0 14m38-14a7 7 0 0 1 0 14M24 65v-5a12 12 0 0 1 9-12m43 17v-5a12 12 0 0 0-9-12" />
              </g>
            </g>
          </motion.g>
        </RepellingGroup>

        <RepellingGroup {...interaction} center={[417, 206]} radius={210} maxOffset={88}>
          <motion.g {...floating(reduced, 6, 11, 8.5, 0.7)}>
            <g transform="translate(297 156) rotate(7 120 50)" filter={paint("shadow")}>
              <rect width="240" height="100" rx="24" fill={paint("glass")} stroke="#c28acb" strokeOpacity=".5" />
              <circle cx="41" cy="44" r="22" fill="#885b96" />
              <g stroke="#f0d7f0" strokeWidth="2.6" strokeLinecap="round">
                <circle cx="41" cy="38" r="7" />
                <path d="M28 56a13 13 0 0 1 26 0" />
              </g>
              <rect x="79" y="29" width="125" height="9" rx="4.5" fill="#bc97c4" opacity=".73" />
              <rect x="79" y="48" width="92" height="8" rx="4" fill="#bc97c4" opacity=".42" />
              <rect x="181" y="63" width="44" height="29" rx="14.5" fill="#49344f" stroke="#b486b8" strokeOpacity=".38" />
              <path d="M203 84l-8-8c-5-5 3-11 8-5 5-6 13 0 8 5Z" fill="#e48aab" />
            </g>
          </motion.g>
        </RepellingGroup>

        <RepellingGroup {...interaction} center={[300, 409]} radius={235} maxOffset={80}>
          <motion.g {...floating(reduced, 3, 9, 9)}>
            <g transform="translate(183 292) rotate(-8 117 117)" filter={paint("shadow")}>
              <rect x="0" y="0" width="234" height="234" rx="54" fill={paint("tile")} />
              <rect x="1" y="1" width="232" height="232" rx="53" stroke={paint("rim")} strokeWidth="2" />
              <rect x="8" y="8" width="218" height="218" rx="47" stroke="#e0b0dc" strokeOpacity=".10" />
              <image href="/images/velony-icon.png" x="16" y="16" width="202" height="202" preserveAspectRatio="xMidYMid meet" />
            </g>
          </motion.g>
        </RepellingGroup>

        <RepellingGroup {...interaction} center={[479, 514]} radius={160} maxOffset={76}>
          <motion.g {...floating(reduced, 5, -10, 7, 0.5)}>
            <g transform="translate(430 465) rotate(12 49 49)" filter={paint("shadow")}>
              <rect width="98" height="98" rx="24" fill={paint("glass")} stroke="#c28acb" strokeOpacity=".5" />
              <g stroke="#e4c6eb" strokeWidth="4.5" strokeLinecap="round">
                <path d="M44 29 34 69M64 29 54 69M29 41h42M24 57h42" />
              </g>
            </g>
          </motion.g>
        </RepellingGroup>

        <RepellingGroup {...interaction} center={[177, 590]} radius={205} maxOffset={88}>
          <motion.g {...floating(reduced, -6, -11, 8, 0.9)}>
            <g transform="translate(62 544) rotate(-8 115 46)" filter={paint("shadow")}>
              <rect width="230" height="92" rx="23" fill={paint("glass")} stroke="#c28acb" strokeOpacity=".5" />
              <circle cx="37" cy="43" r="21" fill="#535b91" />
              <g stroke="#c8d2f3" strokeWidth="2.6" strokeLinecap="round">
                <circle cx="37" cy="37" r="7" />
                <path d="M25 55a12 12 0 0 1 24 0" />
              </g>
              <rect x="73" y="27" width="122" height="9" rx="4.5" fill="#b7a3cf" opacity=".7" />
              <rect x="73" y="47" width="81" height="8" rx="4" fill="#b7a3cf" opacity=".42" />
              <rect x="172" y="57" width="44" height="28" rx="14" fill="#44354f" stroke="#b486b8" strokeOpacity=".38" />
              <path d="m185 71 6 6 11-12" stroke="#c1d2ac" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </motion.g>
        </RepellingGroup>

        <RepellingGroup {...interaction} center={[423, 623]} radius={150} maxOffset={64}>
          <motion.g {...floating(reduced, 3, 6, 8.5, 1.1)}>
            <g transform="translate(365 600)">
              {[
                { x: 0, fill: "#765181", stroke: "#e5c1e9" },
                { x: 35, fill: "#485e87", stroke: "#c4d6f4" },
                { x: 70, fill: "#85595e", stroke: "#f1c7c2" },
              ].map(({ x, fill, stroke }) => (
                <g key={x} transform={`translate(${x} 0)`}>
                  <circle cx="23" cy="23" r="23" fill={fill} stroke="#35263e" strokeWidth="2" />
                  <g stroke={stroke} strokeWidth="2" strokeLinecap="round">
                    <circle cx="23" cy="18" r="6" />
                    <path d="M12 34a11 11 0 0 1 22 0" />
                  </g>
                </g>
              ))}
            </g>
          </motion.g>
        </RepellingGroup>

        <RepellingGroup {...interaction} center={[548, 152]} radius={110} maxOffset={48}>
          <motion.g {...pulsing(reduced, 0.45, 5)}>
            <g stroke="#d79ad8" strokeWidth="5" strokeLinecap="round" opacity=".8">
              <path d="m534 140 8-18M548 152l16-12M553 169l19-3" />
            </g>
          </motion.g>
        </RepellingGroup>
      </svg>
    </div>
  )
}
