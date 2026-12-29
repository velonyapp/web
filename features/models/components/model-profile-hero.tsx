"use client"

import * as React from "react"
import { Check, Copy, Link2, MoreVertical, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ModelAvatar,
  ModelAvatarSkeleton,
} from "@/features/models/components/model-avatar"
import type { Model } from "@/types/model"

type ModelProfileHeroProps = {
  model: Model
  subtitle: string | null
  isOwner: boolean
  copied: boolean
  isDuplicating: boolean
  onCopyLink: () => void
  onDuplicate: () => void
  onRequestDelete: () => void
}

export function ModelProfileHero({
  model,
  subtitle,
  isOwner,
  copied,
  isDuplicating,
  onCopyLink,
  onDuplicate,
  onRequestDelete,
}: ModelProfileHeroProps) {
  const trimmedDescription = model.description.trim()

  return (
    <div className="relative flex flex-col items-center gap-3 text-center">
      <div className="absolute top-0 right-0">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Model options"
                className="cursor-pointer text-muted-foreground hover:text-foreground"
              />
            }
          >
            <MoreVertical />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="bottom" className="w-auto">
            <DropdownMenuItem
              className="cursor-pointer whitespace-nowrap"
              onClick={onCopyLink}
            >
              {copied ? <Check /> : <Link2 />}
              {copied ? "Link copied" : "Copy link"}
            </DropdownMenuItem>

            {!isOwner && (
              <DropdownMenuItem
                className="cursor-pointer whitespace-nowrap"
                disabled={isDuplicating}
                onClick={onDuplicate}
              >
                <Copy />
                Duplicate
              </DropdownMenuItem>
            )}

            {isOwner && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  className="cursor-pointer whitespace-nowrap"
                  onClick={onRequestDelete}
                >
                  <Trash2 />
                  Delete
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ModelAvatar model={model} size="3xl" />

      <div className="w-full max-w-md space-y-1">
        <h1 className="text-xl leading-snug font-semibold tracking-tight wrap-anywhere">
          {model.displayName}
        </h1>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>

      {trimmedDescription && (
        <p className="w-full max-w-md text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted-foreground">
          {model.description}
        </p>
      )}
    </div>
  )
}

export function ModelProfileHeroSkeleton() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <ModelAvatarSkeleton size="3xl" />

      <div className="flex w-full max-w-md flex-col items-center space-y-1">
        <div className="flex h-[1lh] items-center justify-center text-xl leading-snug">
          <Skeleton className="h-5 w-44" />
        </div>
        <div className="flex h-[1lh] items-center justify-center text-xs">
          <Skeleton className="h-3 w-28" />
        </div>
      </div>

      <div className="flex w-full max-w-md flex-col items-center text-sm leading-relaxed">
        <div className="flex h-[1lh] w-full items-center justify-center">
          <Skeleton className="h-3.5 w-3/4" />
        </div>
      </div>
    </div>
  )
}
