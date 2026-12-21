import * as z from "zod"

export const KratosErrorSchema = z.object({
  code: z.number().optional(),
  reason: z.string().optional(),
  message: z.string().optional(),
  metadata: z.record(z.string(), z.string()).optional(),
})

export type KratosErrorResponse = z.output<typeof KratosErrorSchema>

export class KratosError extends Error {
  readonly code: number
  readonly reason?: string
  readonly metadata: Record<string, string>

  constructor(status: number, body?: KratosErrorResponse) {
    super(body?.message || "Something went wrong. Please try again.")
    this.name = "KratosError"
    this.code = body?.code ?? status
    this.reason = body?.reason
    this.metadata = body?.metadata ?? {}
  }

  static async fromResponse(response: Response): Promise<KratosError> {
    const json = await response.json().catch(() => undefined)
    const parsed = KratosErrorSchema.safeParse(json)
    return new KratosError(
      response.status,
      parsed.success ? parsed.data : undefined
    )
  }
}
