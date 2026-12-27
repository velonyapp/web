"use client"

import * as React from "react"
import {
  MonitorIcon,
  MoonIcon,
  SunIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "cn"

import { Field, FieldDescription, FieldTitle } from "@/components/ui/field"
import { Separator } from "@/components/ui/separator"
import {
  useInterfaceSize,
  type InterfaceSize,
} from "@/components/provider/interface-size-provider"

type ThemeOption = "light" | "dark" | "system"

const THEME_OPTIONS: {
  value: ThemeOption
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
]

const SIZE_OPTIONS: {
  value: InterfaceSize
  label: string
  description: string
  previewClassName: string
}[] = [
  {
    value: "compact",
    label: "Compact",
    description: "More content on screen",
    previewClassName: "text-xs",
  },
  {
    value: "default",
    label: "Default",
    description: "Standard interface scale",
    previewClassName: "text-sm",
  },
  {
    value: "large",
    label: "Large",
    description: "Easier to read and tap",
    previewClassName: "text-base",
  },
]

function useIsHydrated() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
}

function ThemePreview({ mode }: { mode: ThemeOption }) {
  if (mode === "system") {
    return (
      <div className="relative flex h-16 w-full overflow-hidden rounded-md border border-border/70">
        <div className="flex w-1/2 flex-col gap-1.5 bg-white p-2">
          <div className="h-1.5 w-8 rounded-full bg-zinc-200" />
          <div className="h-2.5 w-full rounded bg-zinc-100" />
          <div className="mt-auto h-2 w-6 rounded-full bg-zinc-900" />
        </div>
        <div className="flex w-1/2 flex-col gap-1.5 border-l border-border/50 bg-zinc-950 p-2">
          <div className="h-1.5 w-8 rounded-full bg-zinc-700" />
          <div className="h-2.5 w-full rounded bg-zinc-800" />
          <div className="mt-auto h-2 w-6 rounded-full bg-zinc-100" />
        </div>
      </div>
    )
  }

  const isDark = mode === "dark"

  return (
    <div
      className={cn(
        "flex h-16 w-full flex-col gap-1.5 overflow-hidden rounded-md border p-2",
        isDark
          ? "border-zinc-800 bg-zinc-950"
          : "border-zinc-200 bg-white"
      )}
    >
      <div
        className={cn(
          "h-1.5 w-10 rounded-full",
          isDark ? "bg-zinc-700" : "bg-zinc-200"
        )}
      />
      <div
        className={cn(
          "h-2.5 w-full rounded",
          isDark ? "bg-zinc-800" : "bg-zinc-100"
        )}
      />
      <div className="mt-auto flex items-center justify-between">
        <div
          className={cn(
            "h-2 w-8 rounded-full",
            isDark ? "bg-zinc-800" : "bg-zinc-200"
          )}
        />
        <div
          className={cn(
            "h-2 w-6 rounded-full",
            isDark ? "bg-zinc-100" : "bg-zinc-900"
          )}
        />
      </div>
    </div>
  )
}

export function SettingsAppearance() {
  const { theme, setTheme } = useTheme()
  const isHydrated = useIsHydrated()
  const { interfaceSize, setInterfaceSize } = useInterfaceSize()

  const activeTheme: ThemeOption =
    isHydrated &&
    (theme === "light" || theme === "dark" || theme === "system")
      ? theme
      : "system"

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Appearance</h1>
        <p className="text-sm text-muted-foreground">
          Customize how VelonY looks.
        </p>
      </div>

      <Separator />

      <Field>
        <FieldTitle>Theme</FieldTitle>
        <FieldDescription>
          Choose your preferred color mode.
        </FieldDescription>

        <div
          role="radiogroup"
          aria-label="Theme"
          className="mt-1 grid grid-cols-3 gap-3"
        >
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
            const isSelected = activeTheme === value

            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setTheme(value)}
                className={cn(
                  "group flex cursor-pointer flex-col gap-2 rounded-lg border p-2.5 text-left transition-all outline-none active:scale-[0.99] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
                  isSelected
                    ? "border-foreground/25 bg-accent/70 text-foreground shadow-xs"
                    : "border-border bg-card/50 text-muted-foreground hover:border-foreground/15 hover:bg-card hover:text-foreground"
                )}
              >
                <ThemePreview mode={value} />
                <span className="flex items-center gap-1.5 px-0.5 text-xs font-medium">
                  <Icon
                    className={cn(
                      "size-3.5 transition-colors",
                      isSelected
                        ? "text-foreground"
                        : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  {label}
                </span>
              </button>
            )
          })}
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <TriangleAlertIcon className="size-3.5 shrink-0 text-amber-500/80" />
          <span>
            Light mode is still experimental. Dark mode is recommended for the
            best experience.
          </span>
        </p>
      </Field>

      <Separator />

      <Field>
        <FieldTitle>Interface size</FieldTitle>
        <FieldDescription>
          Adjust the overall scale of the interface.
        </FieldDescription>

        <div
          role="radiogroup"
          aria-label="Interface size"
          className="mt-1 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {SIZE_OPTIONS.map(
            ({ value, label, description, previewClassName }) => {
              const isSelected = interfaceSize === value

              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setInterfaceSize(value)}
                  className={cn(
                    "group flex cursor-pointer flex-col justify-between gap-3 rounded-lg border p-3 text-left transition-all outline-none active:scale-[0.99] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
                    isSelected
                      ? "border-foreground/25 bg-accent/70 shadow-xs"
                      : "border-border bg-card/50 hover:border-foreground/15 hover:bg-card"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex h-7 w-fit min-w-8 items-center justify-center rounded-md border px-1.5 font-medium transition-colors",
                      isSelected
                        ? "border-foreground/15 bg-background text-foreground"
                        : "border-border bg-muted/40 text-muted-foreground group-hover:text-foreground",
                      previewClassName
                    )}
                  >
                    Aa
                  </span>

                  <div className="space-y-0.5">
                    <p
                      className={cn(
                        "text-sm font-medium leading-none transition-colors",
                        isSelected
                          ? "text-foreground"
                          : "text-foreground/80 group-hover:text-foreground"
                      )}
                    >
                      {label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </button>
              )
            }
          )}
        </div>
      </Field>
    </div>
  )
}
