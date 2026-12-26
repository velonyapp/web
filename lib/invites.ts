const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const BASE64URL_REGEX = /^[A-Za-z0-9_-]+$/

const UUID_BYTE_LENGTH = 16
const INVITE_CODE_BYTE_LENGTH = 12
const PACKED_BYTE_LENGTH = INVITE_CODE_BYTE_LENGTH + UUID_BYTE_LENGTH
const PACKED_TOKEN_LENGTH = 38

// RFC 8439 ChaCha20 constants ("expand 32-byte k") + domain key ("velony-invite-v1" x2).
const CHACHA_CONSTANTS = [
  0x61707865, 0x3320646e, 0x79622d32, 0x6b206574,
] as const
const INVITE_MASK_KEY = [
  0x6f6c6576, 0x692d796e, 0x7469766e, 0x31762d65, 0x6f6c6576, 0x692d796e,
  0x7469766e, 0x31762d65,
] as const

function rotl32(value: number, shift: number): number {
  return ((value << shift) | (value >>> (32 - shift))) >>> 0
}

function quarterRound(
  state: Uint32Array,
  a: number,
  b: number,
  c: number,
  d: number
) {
  state[a] = (state[a] + state[b]) >>> 0
  state[d] = rotl32(state[d] ^ state[a], 16)

  state[c] = (state[c] + state[d]) >>> 0
  state[b] = rotl32(state[b] ^ state[c], 12)

  state[a] = (state[a] + state[b]) >>> 0
  state[d] = rotl32(state[d] ^ state[a], 8)

  state[c] = (state[c] + state[d]) >>> 0
  state[b] = rotl32(state[b] ^ state[c], 7)
}

function deriveUuidMask(nonce12: Uint8Array): Uint8Array {
  const initial = new Uint32Array(16)
  initial.set(CHACHA_CONSTANTS, 0)
  initial.set(INVITE_MASK_KEY, 4)
  initial[12] = 0

  const view = new DataView(
    nonce12.buffer,
    nonce12.byteOffset,
    nonce12.byteLength
  )
  initial[13] = view.getUint32(0, true)
  initial[14] = view.getUint32(4, true)
  initial[15] = view.getUint32(8, true)

  const working = new Uint32Array(initial)
  for (let i = 0; i < 10; i++) {
    quarterRound(working, 0, 4, 8, 12)
    quarterRound(working, 1, 5, 9, 13)
    quarterRound(working, 2, 6, 10, 14)
    quarterRound(working, 3, 7, 11, 15)

    quarterRound(working, 0, 5, 10, 15)
    quarterRound(working, 1, 6, 11, 12)
    quarterRound(working, 2, 7, 8, 13)
    quarterRound(working, 3, 4, 9, 14)
  }

  const mask = new Uint8Array(UUID_BYTE_LENGTH)
  const maskView = new DataView(mask.buffer)
  for (let i = 0; i < 4; i++) {
    maskView.setUint32(i * 4, (working[i] + initial[i]) >>> 0, true)
  }

  return mask
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

function base64UrlToBytes(value: string): Uint8Array | null {
  if (!value || !BASE64URL_REGEX.test(value)) {
    return null
  }

  const padded = value
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(value.length / 4) * 4, "=")

  try {
    const binary = atob(padded)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }

    if (bytesToBase64Url(bytes) !== value) {
      return null
    }

    return bytes
  } catch {
    return null
  }
}

function uuidToBytes(uuid: string): Uint8Array | null {
  if (!UUID_REGEX.test(uuid)) {
    return null
  }

  const hex = uuid.replace(/-/g, "")
  const bytes = new Uint8Array(UUID_BYTE_LENGTH)
  for (let i = 0; i < UUID_BYTE_LENGTH; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }

  return bytes
}

function bytesToUuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("")

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function packInviteToken(conversationId: string, code: string): string {
  const uuidBytes = uuidToBytes(conversationId)
  if (!uuidBytes) {
    throw new Error("Invalid conversation ID")
  }

  const codeBytes = base64UrlToBytes(code)
  if (!codeBytes || codeBytes.length !== INVITE_CODE_BYTE_LENGTH) {
    throw new Error("Invalid invite code")
  }

  const mask = deriveUuidMask(codeBytes)
  const packed = new Uint8Array(PACKED_BYTE_LENGTH)
  packed.set(codeBytes, 0)
  for (let i = 0; i < UUID_BYTE_LENGTH; i++) {
    packed[INVITE_CODE_BYTE_LENGTH + i] = uuidBytes[i] ^ mask[i]
  }

  return bytesToBase64Url(packed)
}

export function unpackInviteToken(
  token: string
): { conversationId: string; code: string } | null {
  if (token.length !== PACKED_TOKEN_LENGTH) {
    return null
  }

  const bytes = base64UrlToBytes(token)
  if (!bytes || bytes.length !== PACKED_BYTE_LENGTH) {
    return null
  }

  const codeBytes = bytes.subarray(0, INVITE_CODE_BYTE_LENGTH)
  const mask = deriveUuidMask(codeBytes)
  const uuidBytes = new Uint8Array(UUID_BYTE_LENGTH)
  for (let i = 0; i < UUID_BYTE_LENGTH; i++) {
    uuidBytes[i] = bytes[INVITE_CODE_BYTE_LENGTH + i] ^ mask[i]
  }

  const conversationId = bytesToUuid(uuidBytes)
  const code = bytesToBase64Url(codeBytes)

  return { conversationId, code }
}

export function buildInvitePath(conversationId: string, code: string): string {
  return `/i/${packInviteToken(conversationId, code)}`
}

export function buildInviteUrl(
  conversationId: string,
  code: string,
  origin?: string
): string {
  const path = buildInvitePath(conversationId, code)
  const resolvedOrigin =
    origin ?? (typeof window !== "undefined" ? window.location.origin : "")

  return resolvedOrigin ? `${resolvedOrigin}${path}` : path
}

export function formatInviteDisplayUrl(
  conversationId: string,
  code: string
): string {
  const path = buildInvitePath(conversationId, code)
  const host =
    typeof window !== "undefined" ? window.location.host : "velony.app"

  return `${host}${path}`
}

export function getSafeRedirectPath(
  value: string | null | undefined,
  fallback = "/"
): string {
  if (!value) return fallback

  const trimmed = value.trim()
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback
  }

  return trimmed
}
