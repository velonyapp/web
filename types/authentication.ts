export type OAuthProvider = "google" | "apple" | "meta"

export type Authentication = {
  userId: string
  passwordSet: boolean
  oauthProviders: OAuthProvider[]
}
