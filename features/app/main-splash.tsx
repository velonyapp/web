import Image from "next/image"

export function MainSplash() {
  return (
    <div
      role="status"
      aria-label="Loading VelonY"
      className="grid h-svh w-full grid-rows-[1fr_auto_1fr] items-center justify-items-center overflow-hidden bg-background px-6 select-none"
    >
      <div aria-hidden="true" />

      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="animate-splash-glow pointer-events-none absolute -inset-12 rounded-full bg-linear-to-br from-[#ff5a6e]/30 via-[#b048b8]/25 to-[#5468e8]/30 blur-3xl"
        />
        <Image
          src="/images/velony-icon.png"
          alt="VelonY"
          width={88}
          height={88}
          className="animate-splash-breathe relative size-20 object-contain drop-shadow-[0_12px_28px_rgba(176,72,184,0.22)] sm:size-22"
          priority
          unoptimized
        />
      </div>

      <div className="flex flex-col items-center gap-4 self-end pb-10 sm:pb-12">
        <div
          aria-hidden="true"
          className="relative h-0.5 w-24 overflow-hidden rounded-full bg-foreground/10"
        >
          <div className="animate-splash-progress h-full w-1/3 rounded-full bg-linear-to-r from-[#ff5a6e] via-[#b048b8] to-[#5468e8]" />
        </div>
        <Image
          src="/images/velony-wordmark.png"
          alt="VelonY"
          width={96}
          height={24}
          className="h-5 w-auto object-contain opacity-90 sm:h-6"
          priority
          unoptimized
        />
        <span className="sr-only">Loading VelonY</span>
      </div>
    </div>
  )
}
