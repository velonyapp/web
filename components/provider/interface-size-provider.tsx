"use client"

import * as React from "react"

export type InterfaceSize = "compact" | "default" | "large"

const STORAGE_KEY = "velony-interface-size"
const ATTRIBUTE = "data-interface-size"
const CHANGE_EVENT = "velony:interface-size-change"
const INIT_SCRIPT = `(function(){try{var v=localStorage.getItem("${STORAGE_KEY}");if(v==="compact"||v==="large"){document.documentElement.setAttribute("${ATTRIBUTE}",v);}}catch(e){}})();`

type InterfaceSizeContextValue = {
  interfaceSize: InterfaceSize
  setInterfaceSize: (size: InterfaceSize) => void
}

const InterfaceSizeContext =
  React.createContext<InterfaceSizeContextValue | null>(null)

function isInterfaceSize(value: unknown): value is InterfaceSize {
  return value === "compact" || value === "default" || value === "large"
}

function readStoredInterfaceSize(): InterfaceSize {
  if (typeof window === "undefined") {
    return "default"
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return isInterfaceSize(stored) ? stored : "default"
  } catch {
    return "default"
  }
}

function applyInterfaceSize(size: InterfaceSize) {
  if (typeof document === "undefined") {
    return
  }

  if (size === "default") {
    document.documentElement.removeAttribute(ATTRIBUTE)
  } else {
    document.documentElement.setAttribute(ATTRIBUTE, size)
  }
}

function subscribe(callback: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === null || event.key === STORAGE_KEY) {
      applyInterfaceSize(readStoredInterfaceSize())
      callback()
    }
  }

  function handleChange() {
    callback()
  }

  window.addEventListener("storage", handleStorage)
  window.addEventListener(CHANGE_EVENT, handleChange)
  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener(CHANGE_EVENT, handleChange)
  }
}

const InterfaceSizeScript = React.memo(function InterfaceSizeScript() {
  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: INIT_SCRIPT }}
    />
  )
})

function InterfaceSizeProvider({ children }: { children: React.ReactNode }) {
  const interfaceSize = React.useSyncExternalStore<InterfaceSize>(
    subscribe,
    readStoredInterfaceSize,
    () => "default"
  )

  React.useEffect(() => {
    applyInterfaceSize(interfaceSize)
  }, [interfaceSize])

  const setInterfaceSize = React.useCallback((nextSize: InterfaceSize) => {
    applyInterfaceSize(nextSize)

    try {
      if (nextSize === "default") {
        window.localStorage.removeItem(STORAGE_KEY)
      } else {
        window.localStorage.setItem(STORAGE_KEY, nextSize)
      }
    } catch {
      // Ignore storage write failures (e.g. private browsing restrictions)
    }

    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])

  const value = React.useMemo(
    () => ({ interfaceSize, setInterfaceSize }),
    [interfaceSize, setInterfaceSize]
  )

  return (
    <InterfaceSizeContext.Provider value={value}>
      <InterfaceSizeScript />
      {children}
    </InterfaceSizeContext.Provider>
  )
}

function useInterfaceSize() {
  const context = React.useContext(InterfaceSizeContext)
  if (!context) {
    throw new Error(
      "useInterfaceSize must be used within an InterfaceSizeProvider."
    )
  }
  return context
}

export { InterfaceSizeProvider, useInterfaceSize }
