"use client"

import * as React from "react"

import { ModelProfile } from "@/features/models/components/model-profile"

type ModelPageProps = {
  params: Promise<{ id: string }>
}

export default function ModelPage({ params }: ModelPageProps) {
  const { id } = React.use(params)

  return <ModelProfile modelId={id} />
}
