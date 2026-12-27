"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { cn } from "cn"
import { CameraIcon, UserRoundIcon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { OnboardingShell } from "@/features/onboarding/components/onboarding-shell"
import { KratosError } from "@/lib/api/errors"
import { uploadAvatar } from "@/services/upload-avatar"
import type { User } from "@/types/user"

const ALLOWED_AVATAR_TYPES = new Set(["image/png", "image/jpeg", "image/webp"])
const MAX_AVATAR_BYTES = 5 * 1024 * 1024

type OnboardingAvatarFormProps = {
  nextPath?: string
}

export function OnboardingAvatarForm({
  nextPath = "/",
}: OnboardingAvatarFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()

  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const objectUrlRef = React.useRef<string | null>(null)

  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [isUploading, setIsUploading] = React.useState(false)

  const signinHref =
    nextPath !== "/"
      ? `/onboarding/signin?next=${encodeURIComponent(nextPath)}`
      : "/onboarding/signin"

  React.useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
        objectUrlRef.current = null
      }
    }
  }, [])

  function openFilePicker() {
    if (isUploading) {
      return
    }
    fileInputRef.current?.click()
  }

  function clearSelection() {
    if (isUploading) {
      return
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setSelectedFile(null)
    setPreviewUrl(null)
    setError(null)
  }

  function selectFile(file: File | undefined) {
    if (!file) {
      return
    }

    setError(null)

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setError("Avatar must be a PNG, JPEG, or WebP image.")
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setError("Avatar must be 5 MB or smaller.")
      return
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }

    const nextUrl = URL.createObjectURL(file)
    objectUrlRef.current = nextUrl
    setSelectedFile(file)
    setPreviewUrl(nextUrl)
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    selectFile(file)
  }

  function handleDragOver(event: React.DragEvent) {
    event.preventDefault()
    if (!isUploading && !isDragging) {
      setIsDragging(true)
    }
  }

  function handleDragLeave(event: React.DragEvent) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false)
    }
  }

  function handleDrop(event: React.DragEvent) {
    event.preventDefault()
    setIsDragging(false)
    if (isUploading) {
      return
    }
    selectFile(event.dataTransfer.files?.[0])
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedFile) {
      openFilePicker()
      return
    }

    if (isUploading) {
      return
    }

    setError(null)
    setIsUploading(true)

    try {
      const avatarUrl = await uploadAvatar(selectedFile)
      queryClient.setQueryData<User>(["users", "me"], (current) =>
        current ? { ...current, avatarUrl } : current
      )
      router.replace(nextPath)
    } catch (err) {
      if (err instanceof KratosError) {
        if (err.code === 401) {
          router.replace(signinHref)
          return
        }

        if (err.code === 429) {
          setError("Please wait a few seconds before uploading another avatar.")
          return
        }

        if (err.code === 413) {
          setError("Avatar must be 5 MB or smaller.")
          return
        }

        setError(err.message)
        return
      }

      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload avatar. Please try again."
      )
    } finally {
      setIsUploading(false)
    }
  }

  function handleSkip() {
    router.replace(nextPath)
  }

  return (
    <OnboardingShell
      title="Add an avatar"
      description="Upload an avatar so people can recognize you."
      showSocial={false}
    >
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            disabled={isUploading}
            onChange={handleFileChange}
          />

          <div className="flex flex-col items-center gap-3 py-2">
            <button
              type="button"
              disabled={isUploading}
              onClick={openFilePicker}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              aria-label={selectedFile ? "Change avatar" : "Choose avatar"}
              className={cn(
                "group relative inline-flex size-24 cursor-pointer items-center justify-center overflow-hidden rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed",
                !selectedFile && "border border-dashed border-border",
                isDragging && "border-primary ring-2 ring-ring"
              )}
            >
              <Avatar className="size-24">
                <AvatarImage
                  src={previewUrl ?? undefined}
                  alt="Avatar preview"
                />
                <AvatarFallback className="bg-muted/50 text-muted-foreground">
                  <UserRoundIcon className="size-10" />
                </AvatarFallback>
              </Avatar>

              {isUploading ? (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/60">
                  <Spinner className="size-6" />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white transition-opacity",
                    isDragging
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                  )}
                >
                  <CameraIcon className="size-6" />
                </div>
              )}
            </button>

            {selectedFile ? (
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={openFilePicker}
                  className="cursor-pointer font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Change
                </button>
                <span aria-hidden="true" className="text-border">
                  ·
                </span>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={clearSelection}
                  className="cursor-pointer font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <p className="text-center text-xs text-muted-foreground">
                PNG, JPEG, or WebP · Max 5 MB
              </p>
            )}

            {error && (
              <FieldError role="alert" className="text-center">
                {error}
              </FieldError>
            )}
          </div>

          <Field>
            <Button
              type="submit"
              disabled={isUploading}
              className="cursor-pointer"
            >
              {isUploading
                ? "Uploading..."
                : selectedFile
                  ? "Continue"
                  : "Choose avatar"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={isUploading}
              className="cursor-pointer text-muted-foreground"
              onClick={handleSkip}
            >
              Skip for now
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </OnboardingShell>
  )
}
