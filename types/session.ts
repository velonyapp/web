export type Session = {
  id: string
  userAgent: string | null
  ipAddress: string | null
  createTime: Date
  lastActiveTime: Date
  expireTime: Date
  current: boolean
}
