"use client"

import { useEffect, useId, useState, type PointerEvent } from "react"
import { cn } from "cn"
import { Sparkles } from "lucide-react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import { VelonYIcon, VelonYWordmark } from "@/components/brand/velony-logo"

/* -------------------------------------------------------------------------- */
/*  Story timeline                                                            */
/*  One shared loop so every bubble, pulse, and ripple stays in sync:         */
/*  You ask -> Virgo (AI) types + replies -> Rachelyn reacts -> loop.             */
/* -------------------------------------------------------------------------- */

const LOOP = 11

const STORY = {
  you: { bubbleIn: 0.03, halo: [0.02, 0.2], pulse: [0.07, 0.21] },
  virgo: {
    typingIn: 0.25,
    typingOut: 0.35,
    bubbleIn: 0.38,
    halo: [0.25, 0.54],
    pulse: [0.41, 0.55],
  },
  rachelyn: { bubbleIn: 0.61, halo: [0.6, 0.79], pulse: [0.65, 0.79] },
  bubbleOut: 0.88,
  arrivals: [0.21, 0.55, 0.79],
} as const

const CENTER = { x: 300, y: 300 }

const NODES = {
  you: { x: 120, y: 150 },
  virgo: { x: 486, y: 262 },
  rachelyn: { x: 196, y: 476 },
} as const

const PATHS = {
  you: "M120 150 C 210 150, 240 232, 300 300",
  virgo: "M486 262 C 430 228, 368 250, 300 300",
  rachelyn: "M196 476 C 196 400, 250 352, 300 300",
} as const

const ROTATING_WORDS = ["your team", "your agents", "any model", "everyone"]

const BUBBLE_SURFACE =
  "rounded-[0.9em] border border-white/10 bg-[#241a35]/95 text-white/88 shadow-[0_8px_24px_rgba(6,3,14,0.55)] backdrop-blur-md"

function loop(times: number[]) {
  return {
    duration: LOOP,
    times,
    repeat: Infinity,
    ease: "easeInOut" as const,
  }
}

function bubbleMotion(reduced: boolean, inAt: number, outAt: number) {
  if (reduced) {
    return { initial: false as const, animate: { opacity: 1, y: 0, scale: 1 } }
  }

  return {
    initial: { opacity: 0, y: 6, scale: 0.96 },
    animate: {
      opacity: [0, 0, 1, 1, 0, 0],
      y: [6, 6, 0, 0, -4, -4],
      scale: [0.96, 0.96, 1, 1, 0.98, 0.98],
    },
    transition: loop([0, inAt, inAt + 0.04, outAt, outAt + 0.04, 1]),
  }
}

const hidden = { initial: false as const, animate: { opacity: 0 } }

function haloMotion(reduced: boolean, on: number, off: number) {
  if (reduced) return hidden

  return {
    initial: { opacity: 0 },
    animate: { opacity: [0, 0, 1, 0, 0] },
    transition: loop([0, on, on + 0.04, off, 1]),
  }
}

function pulseMotion(reduced: boolean, start: number, end: number) {
  if (reduced) return hidden

  return {
    initial: { pathLength: 0.14, pathOffset: 0, opacity: 0 },
    animate: {
      pathOffset: [0, 0, 0.03, 0.83, 0.86, 0.86],
      opacity: [0, 0, 1, 1, 0, 0],
    },
    transition: loop([0, start, start + 0.015, end - 0.015, end, 1]),
  }
}

function flareMotion(reduced: boolean, at: number) {
  if (reduced) return hidden

  return {
    initial: { opacity: 0, scale: 1 },
    animate: {
      opacity: [0, 0, 0.7, 0, 0],
      scale: [1, 1, 1, 1.85, 1.85],
    },
    transition: loop([0, at, at + 0.003, at + 0.1, 1]),
  }
}

function coreBumpMotion(reduced: boolean, arrivals: readonly number[]) {
  if (reduced) return { initial: false as const, animate: { scale: 1 } }

  const times = [0]
  const scale = [1]
  for (const at of arrivals) {
    times.push(at, at + 0.025, at + 0.1)
    scale.push(1, 1.05, 1)
  }
  times.push(1)
  scale.push(1)

  return {
    initial: { scale: 1 },
    animate: { scale },
    transition: loop(times),
  }
}

/* -------------------------------------------------------------------------- */
/*  Small presentational pieces                                               */
/* -------------------------------------------------------------------------- */

function PersonGlyph({ stroke }: { stroke: string }) {
  return (
    <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" fill="none">
      <circle cx="0" cy="-6" r="7" />
      <path d="M-13 15a13 13 0 0 1 26 0" />
    </g>
  )
}

function BotGlyph() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 -13v-6" stroke="#ecd0f3" strokeWidth="2.2" />
      <circle cx="0" cy="-21" r="2.6" fill="#ff7486" />
      <path d="M-17 -3v7M17 -3v7" stroke="#cfa9dc" strokeWidth="2.2" />
      <rect
        x="-12.5"
        y="-12"
        width="25"
        height="21"
        rx="6.5"
        stroke="#f1d6f6"
        strokeWidth="2.2"
        fill="#241838"
      />
      <rect x="-6.5" y="-5.5" width="3.6" height="6.5" rx="1.8" fill="#f7dcfb" />
      <rect x="2.9" y="-5.5" width="3.6" height="6.5" rx="1.8" fill="#b7c8ff" />
    </g>
  )
}

function TypingDots({ reduced }: { reduced: boolean }) {
  return (
    <span className="flex items-center gap-[0.28em]">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="block size-[0.42em] rounded-full bg-white/70"
          initial={false}
          animate={reduced ? { opacity: 0.7 } : { opacity: [0.25, 1, 0.25] }}
          transition={
            reduced
              ? { duration: 0 }
              : {
                  duration: 1.1,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.16,
                }
          }
        />
      ))}
    </span>
  )
}

function RotatingWord({ reduced }: { reduced: boolean }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduced) return

    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % ROTATING_WORDS.length)
    }, 2600)

    return () => window.clearInterval(interval)
  }, [reduced])

  const word = reduced ? ROTATING_WORDS[0] : ROTATING_WORDS[index]

  return (
    <span className="relative inline-flex overflow-hidden pb-[0.08em] align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={word}
          className="inline-block bg-linear-to-r from-[#ff7a85] via-[#d977c9] to-[#8f9cf5] bg-clip-text text-transparent"
          initial={{ y: "0.55em", opacity: 0, filter: "blur(4px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-0.55em", opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/*  Artwork                                                                   */
/* -------------------------------------------------------------------------- */

type OnboardingArtworkProps = {
  className?: string
}

export function OnboardingArtwork({
  className,
}: OnboardingArtworkProps) {
  const id = useId()
  const reduced = useReducedMotion() === true
  const paint = (name: string) => `url(#${id}-${name})`

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const springX = useSpring(pointerX, { stiffness: 90, damping: 20, mass: 0.8 })
  const springY = useSpring(pointerY, { stiffness: 90, damping: 20, mass: 0.8 })
  const stageX = useTransform(springX, (value) => value * 16)
  const stageY = useTransform(springY, (value) => value * 12)
  const glowX = useTransform(springX, (value) => value * -36)
  const glowY = useTransform(springY, (value) => value * -28)

  function resetPointer() {
    pointerX.set(0)
    pointerY.set(0)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === "touch") {
      resetPointer()
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    pointerX.set((event.clientX - rect.left) / rect.width - 0.5)
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  const nodeHalo = (on: number, off: number) => ({
    ...haloMotion(reduced, on, off),
    style: { transformBox: "fill-box" as const, transformOrigin: "center" },
  })

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex flex-col overflow-hidden bg-[#0e0915] select-none",
        className
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
    >
      {/* Atmosphere: aurora glows + film grain */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={reduced ? undefined : { x: glowX, y: glowY }}
      >
        <div className="absolute -top-32 -left-28 size-[26rem] rounded-full bg-[#ff5864]/16 blur-3xl" />
        <div className="absolute top-[42%] left-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#a34fbf]/18 blur-3xl" />
        <div className="absolute -right-32 -bottom-36 size-[28rem] rounded-full bg-[#4c6bc8]/22 blur-3xl" />
      </motion.div>
      <svg
        className="pointer-events-none absolute inset-0 size-full opacity-[0.08] mix-blend-soft-light"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id={`${id}-grain`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter={paint("grain")} />
      </svg>

      {/* Stage: a square that always fits the available space */}
      <div className="pointer-events-none relative z-10 flex min-h-0 flex-1 items-center justify-center [container-type:size]">
        <motion.div
          className="relative [container-type:inline-size]"
          style={{
            width: "min(100cqw, 100cqh, 620px)",
            height: "min(100cqw, 100cqh, 620px)",
            ...(reduced ? {} : { x: stageX, y: stageY }),
          }}
        >
          <svg
            viewBox="0 0 600 600"
            className="absolute inset-0 size-full overflow-visible"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id={`${id}-ribbon-you`}
                gradientUnits="userSpaceOnUse"
                x1={NODES.you.x}
                y1={NODES.you.y}
                x2={CENTER.x}
                y2={CENTER.y}
              >
                <stop stopColor="#ff6b7d" />
                <stop offset="1" stopColor="#c35bb4" />
              </linearGradient>
              <linearGradient
                id={`${id}-ribbon-virgo`}
                gradientUnits="userSpaceOnUse"
                x1={NODES.virgo.x}
                y1={NODES.virgo.y}
                x2={CENTER.x}
                y2={CENTER.y}
              >
                <stop stopColor="#b083f4" />
                <stop offset="1" stopColor="#c35bb4" />
              </linearGradient>
              <linearGradient
                id={`${id}-ribbon-rachelyn`}
                gradientUnits="userSpaceOnUse"
                x1={NODES.rachelyn.x}
                y1={NODES.rachelyn.y}
                x2={CENTER.x}
                y2={CENTER.y}
              >
                <stop stopColor="#6f8cf0" />
                <stop offset="1" stopColor="#c35bb4" />
              </linearGradient>
              <linearGradient id={`${id}-me`} x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#d44365" />
                <stop offset=".52" stopColor="#8838a3" />
                <stop offset="1" stopColor="#3e53c4" />
              </linearGradient>
              <linearGradient id={`${id}-brand`} x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#ff5c6a" />
                <stop offset=".5" stopColor="#bc4a9c" />
                <stop offset="1" stopColor="#4c6bc8" />
              </linearGradient>
              <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#f297c8" />
                <stop offset=".52" stopColor="#a679c4" stopOpacity=".35" />
                <stop offset="1" stopColor="#7286e8" />
              </linearGradient>
              <radialGradient id={`${id}-disc`} cx="38%" cy="32%" r="78%">
                <stop stopColor="#3a2650" />
                <stop offset=".55" stopColor="#21162f" />
                <stop offset="1" stopColor="#160f22" />
              </radialGradient>
              <radialGradient id={`${id}-core-glow`}>
                <stop stopColor="#c35bb4" stopOpacity=".5" />
                <stop offset=".6" stopColor="#7e54bd" stopOpacity=".12" />
                <stop offset="1" stopColor="#7e54bd" stopOpacity="0" />
              </radialGradient>
              <filter
                id={`${id}-blur`}
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
              >
                <feGaussianBlur stdDeviation="5" />
              </filter>
              <filter
                id={`${id}-shadow`}
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
              >
                <feDropShadow
                  dx="0"
                  dy="14"
                  stdDeviation="14"
                  floodColor="#07040e"
                  floodOpacity=".6"
                />
              </filter>
            </defs>

            {/* Quiet spatial rings */}
            <g stroke="#ffffff">
              <circle cx={CENTER.x} cy={CENTER.y} r="150" strokeOpacity=".05" />
              <circle
                cx={CENTER.x}
                cy={CENTER.y}
                r="225"
                strokeOpacity=".045"
                strokeDasharray="3 7"
              />
              <circle cx={CENTER.x} cy={CENTER.y} r="292" strokeOpacity=".03" />
            </g>

            {/* Core glow */}
            <circle
              cx={CENTER.x}
              cy={CENTER.y}
              r="170"
              fill={paint("core-glow")}
            />

            {/* Threads: every voice flows into the same conversation */}
            {(["you", "virgo", "rachelyn"] as const).map((key) => (
              <g key={`thread-${key}`}>
                <path
                  d={PATHS[key]}
                  stroke={paint(`ribbon-${key}`)}
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity=".16"
                  filter={paint("blur")}
                />
                <path
                  d={PATHS[key]}
                  stroke={paint(`ribbon-${key}`)}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity=".55"
                />
              </g>
            ))}

            {/* Message pulses travelling along each thread */}
            {(
              [
                ["you", STORY.you.pulse],
                ["virgo", STORY.virgo.pulse],
                ["rachelyn", STORY.rachelyn.pulse],
              ] as const
            ).map(([key, [start, end]]) => (
              <g key={`pulse-${key}`}>
                <motion.path
                  d={PATHS[key]}
                  stroke={paint(`ribbon-${key}`)}
                  strokeWidth="9"
                  strokeLinecap="round"
                  filter={paint("blur")}
                  {...pulseMotion(reduced, start, end)}
                />
                <motion.path
                  d={PATHS[key]}
                  stroke="#fbe6fb"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  {...pulseMotion(reduced, start, end)}
                />
              </g>
            ))}

            {/* Ambient voice ripples */}
            {!reduced &&
              [0, 2].map((delay) => (
                <motion.circle
                  key={`ripple-${delay}`}
                  cx={CENTER.x}
                  cy={CENTER.y}
                  r="80"
                  stroke="#d98ad3"
                  strokeWidth="1.2"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  initial={{ scale: 1, opacity: 0 }}
                  animate={{ scale: [1, 2.3], opacity: [0.22, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay,
                  }}
                />
              ))}

            {/* Arrival flares when a message lands */}
            {STORY.arrivals.map((at) => (
              <motion.circle
                key={`flare-${at}`}
                cx={CENTER.x}
                cy={CENTER.y}
                r="80"
                stroke={paint("rim")}
                strokeWidth="2"
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                {...flareMotion(reduced, at)}
              />
            ))}

            {/* The conversation core */}
            <motion.g
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              {...coreBumpMotion(reduced, STORY.arrivals)}
            >
              <circle
                cx={CENTER.x}
                cy={CENTER.y}
                r="74"
                fill={paint("disc")}
                filter={paint("shadow")}
              />
              <circle
                cx={CENTER.x}
                cy={CENTER.y}
                r="73"
                stroke={paint("rim")}
                strokeWidth="1.6"
              />
              <circle
                cx={CENTER.x}
                cy={CENTER.y}
                r="64"
                stroke="#e8bde6"
                strokeOpacity=".1"
              />
              <VelonYIcon
                x={CENTER.x - 46}
                y={CENTER.y - 46}
                width={92}
                height={92}
              />
            </motion.g>

            {/* Participants */}
            <g transform={`translate(${NODES.you.x} ${NODES.you.y})`}>
              <motion.circle
                r="40"
                stroke={paint("ribbon-you")}
                strokeWidth="1.6"
                {...nodeHalo(STORY.you.halo[0], STORY.you.halo[1])}
              />
              <circle r="28" fill={paint("me")} filter={paint("shadow")} />
              <circle r="27.5" stroke="#ffffff" strokeOpacity=".18" />
              <PersonGlyph stroke="#ffffff" />
              <text
                y="50"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="500"
                fill="#ffffff"
                fillOpacity=".6"
              >
                You
              </text>
            </g>

            <g transform={`translate(${NODES.virgo.x} ${NODES.virgo.y})`}>
              <motion.circle
                r="40"
                stroke={paint("ribbon-virgo")}
                strokeWidth="1.6"
                {...nodeHalo(STORY.virgo.halo[0], STORY.virgo.halo[1])}
              />
              <circle r="28" fill="#1d1430" filter={paint("shadow")} />
              <circle r="27" stroke={paint("brand")} strokeWidth="2.4" />
              <BotGlyph />
              <text
                y="50"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="500"
                fill="#ffffff"
                fillOpacity=".6"
              >
                Virgo
                <tspan fill="#f2a8e4" fillOpacity=".95">
                  {" "}
                  · AI
                </tspan>
              </text>
            </g>

            <g transform={`translate(${NODES.rachelyn.x} ${NODES.rachelyn.y})`}>
              <motion.circle
                r="40"
                stroke={paint("ribbon-rachelyn")}
                strokeWidth="1.6"
                {...nodeHalo(STORY.rachelyn.halo[0], STORY.rachelyn.halo[1])}
              />
              <circle r="28" fill="#43609c" filter={paint("shadow")} />
              <circle r="27.5" stroke="#ffffff" strokeOpacity=".18" />
              <PersonGlyph stroke="#dce8ff" />
              <text
                y="50"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="500"
                fill="#ffffff"
                fillOpacity=".6"
              >
                Rachelyn
              </text>
            </g>
          </svg>

          {/* Message bubbles (HTML for crisp typography) */}
          <div className="absolute inset-0 text-[clamp(10px,2.15cqw,13.5px)] leading-snug">
            {/* You */}
            <div
              className="absolute"
              style={{
                left: `${((NODES.you.x - 28) / 600) * 100}%`,
                top: `${((NODES.you.y - 42) / 600) * 100}%`,
                transform: "translateY(-100%)",
              }}
            >
              <motion.div
                className={cn(
                  BUBBLE_SURFACE,
                  "rounded-bl-[0.3em] px-[0.85em] py-[0.5em] whitespace-nowrap"
                )}
                {...bubbleMotion(reduced, STORY.you.bubbleIn, STORY.bubbleOut)}
              >
                <span className="font-semibold text-white">@Virgo</span> draft
                our launch plan
              </motion.div>
            </div>

            {/* Virgo (AI) */}
            <div
              className="absolute"
              style={{
                left: `${((NODES.virgo.x + 28) / 600) * 100}%`,
                top: `${((NODES.virgo.y - 42) / 600) * 100}%`,
                transform: "translate(-100%, -100%)",
              }}
            >
              <div className="relative">
                <motion.div
                  className={cn(
                    BUBBLE_SURFACE,
                    "flex items-center gap-[0.45em] rounded-br-[0.3em] px-[0.85em] py-[0.5em] whitespace-nowrap"
                  )}
                  {...bubbleMotion(
                    reduced,
                    STORY.virgo.bubbleIn,
                    STORY.bubbleOut
                  )}
                >
                  <Sparkles className="size-[1.05em] shrink-0 text-[#f2a8e4]" />
                  Done — 5-step launch plan ready
                </motion.div>

                {!reduced && (
                  <motion.div
                    className={cn(
                      BUBBLE_SURFACE,
                      "absolute right-0 bottom-0 flex items-center rounded-br-[0.3em] px-[0.85em] py-[0.72em]"
                    )}
                    {...bubbleMotion(
                      reduced,
                      STORY.virgo.typingIn,
                      STORY.virgo.typingOut
                    )}
                  >
                    <TypingDots reduced={reduced} />
                  </motion.div>
                )}
              </div>
            </div>

            {/* Rachelyn */}
            <div
              className="absolute"
              style={{
                left: `${((NODES.rachelyn.x + 40) / 600) * 100}%`,
                top: `${(NODES.rachelyn.y / 600) * 100}%`,
                transform: "translateY(-50%)",
              }}
            >
              <motion.div
                className={cn(
                  BUBBLE_SURFACE,
                  "rounded-bl-[0.3em] px-[0.85em] py-[0.5em] whitespace-nowrap"
                )}
                {...bubbleMotion(reduced, STORY.rachelyn.bubbleIn, STORY.bubbleOut)}
              >
                Perfect — sharing with the team 🚀
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Editorial footer */}
      <div className="pointer-events-none relative z-10 flex flex-col gap-2.5 px-7 pb-7 xl:px-9 xl:pb-9">
        <VelonYWordmark className="h-4 w-auto self-start text-[#EAEBEE] opacity-90" />
        <h2 className="text-2xl leading-tight font-semibold tracking-tight text-white xl:text-[1.75rem]">
          Talk with <RotatingWord reduced={reduced} />
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-white/60">
          People and AI agents, side by side in the same conversation.
        </p>
      </div>
    </div>
  )
}
