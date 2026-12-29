"use client"

import * as React from "react"
import { AlertCircle, Cpu, RotateCw, Search } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/spinner"
import {
  ModelSidebarMenuItem,
  ModelSidebarMenuItemSkeleton,
} from "@/features/models/components/model-sidebar-menu-item"
import { NewModelButton } from "@/features/models/components/new-model-button"
import { useModels } from "@/features/models/hooks/use-models"
import { useSyncModels } from "@/features/models/hooks/use-sync-models"
import { useSyncUserModelList } from "@/features/models/hooks/use-sync-user-model-list"
import { useUserModelList } from "@/features/models/hooks/use-user-model-list"
import { useIntersection } from "@/hooks/use-intersection"
import { useListReorderAnimation } from "@/hooks/use-list-reorder-animation"

type ModelSidebarMenuProps = React.ComponentProps<typeof SidebarMenu> & {
  viewportRef: React.RefObject<HTMLDivElement | null>
  search?: string
  onClearSearch?: () => void
}

export function ModelSidebarMenu({
  viewportRef,
  search = "",
  onClearSearch,
  className,
  ref,
  ...props
}: ModelSidebarMenuProps) {
  const { data: userModels } = useUserModelList()

  const modelIds = React.useMemo(
    () => userModels.map(({ modelId }) => modelId),
    [userModels]
  )

  const { data: models } = useModels(modelIds)

  const {
    isPending,
    isError,
    error,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSyncUserModelList()

  useSyncModels(modelIds)

  const modelsById = React.useMemo(
    () => new Map(models.map((model) => [model.id, model])),
    [models]
  )

  const orderedEntries = React.useMemo(
    () =>
      userModels.map((userModel) => ({
        userModel,
        model: modelsById.get(userModel.modelId),
      })),
    [userModels, modelsById]
  )

  const normalizedSearch = search.trim().toLowerCase()

  const filteredEntries = React.useMemo(() => {
    return orderedEntries.filter(({ model }) => {
      if (!model || model.state === "pending") {
        return !normalizedSearch
      }
      if (model.state === "missing") {
        return false
      }
      if (normalizedSearch) {
        return (
          model.displayName.toLowerCase().includes(normalizedSearch) ||
          model.description.toLowerCase().includes(normalizedSearch) ||
          model.baseModel.toLowerCase().includes(normalizedSearch)
        )
      }
      return true
    })
  }, [orderedEntries, normalizedSearch])

  const lastUserModelId = userModels.at(-1)?.id
  const filteredModelIds = filteredEntries.map(
    ({ userModel }) => userModel.modelId
  )

  const listRef = useListReorderAnimation<HTMLUListElement>({
    itemIds: filteredModelIds,
    viewportRef,
    resetKey: normalizedSearch,
  })

  const setMenuRef = React.useCallback(
    (node: HTMLUListElement | null) => {
      listRef.current = node
      if (typeof ref === "function") {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    },
    [listRef, ref]
  )

  const observerRef = useIntersection<HTMLLIElement>({
    viewportRef,
    targetId: lastUserModelId,
    rootMargin: "0px 0px 750px 0px",
    onIntersectionEnter: () => {
      if (hasNextPage && !isFetching) {
        void fetchNextPage({ cancelRefetch: false })
      }
    },
  })

  if (isPending && userModels.length === 0) {
    return (
      <SidebarMenu {...props}>
        {Array.from({ length: 25 }, (_, index) => (
          <ModelSidebarMenuItemSkeleton key={index} />
        ))}
      </SidebarMenu>
    )
  }

  if (isError && userModels.length === 0) {
    return (
      <div
        role="alert"
        className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center"
      >
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <AlertCircle className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">
            Couldn&apos;t load models
          </p>
          <p className="text-[0.6875rem] text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "Something went wrong. Please try again."}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1 cursor-pointer"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          {isFetching ? <Spinner /> : <RotateCw />}
          Retry
        </Button>
      </div>
    )
  }

  if (userModels.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <Cpu className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">No models yet</p>
          <p className="text-[0.6875rem] text-muted-foreground">
            Create a model and it will show up here.
          </p>
        </div>
        <NewModelButton variant="empty" />
      </div>
    )
  }

  if (normalizedSearch && filteredEntries.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
        <div className="flex size-9 items-center justify-center rounded-full border bg-muted/40 text-muted-foreground">
          <Search className="size-4" />
        </div>
        <div className="max-w-52 space-y-0.5">
          <p className="text-xs font-medium text-foreground">No models found</p>
          <p className="text-[0.6875rem] text-muted-foreground">
            No models match &ldquo;{search.trim()}&rdquo;.
          </p>
        </div>
        {onClearSearch && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-1 cursor-pointer"
            onClick={onClearSearch}
          >
            Clear search
          </Button>
        )}
      </div>
    )
  }

  return (
    <SidebarMenu
      ref={setMenuRef}
      className={cn("relative", className)}
      {...props}
    >
      {filteredEntries.map(({ userModel, model }, index, items) => {
        const refProp =
          !normalizedSearch && index === items.length - 1
            ? observerRef
            : undefined

        if (!model || model.state === "pending") {
          return (
            <ModelSidebarMenuItemSkeleton key={userModel.id} ref={refProp} />
          )
        }

        return (
          <ModelSidebarMenuItem
            key={userModel.id}
            ref={refProp}
            model={model}
          />
        )
      })}

      {!normalizedSearch && isFetchingNextPage && (
        <SidebarMenuItem className="flex justify-center p-4">
          <Spinner className="size-3 text-muted-foreground" />
        </SidebarMenuItem>
      )}
    </SidebarMenu>
  )
}
