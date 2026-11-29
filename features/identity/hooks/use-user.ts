import { eq, useLiveQuery } from "@tanstack/react-db"
import { usersCollection } from "@/features/identity/collections/users"

export function useUser(id: string) {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ user: usersCollection })
        .where(({ user }) => eq(user.id, id))
        .findOne(),
  })
}
