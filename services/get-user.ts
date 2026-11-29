import { UserSchema, toUser } from "@/services/common"
import { usersMock } from "@/services/mock"
import type { User } from "@/types/user"

const GetUserResponseSchema = UserSchema.transform(toUser)

export async function getUser(id: string): Promise<User> {
  const response = await fetchMock(id)

  if (response.status === 404) {
    return {
      id,
      state: "missing",
      username: "",
      email: null,
      avatarUrl: null,
      createTime: new Date(0),
    }
  }

  const data: unknown = await response.json()
  return GetUserResponseSchema.parse(data)
}

async function fetchMock(id: string): Promise<Response> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const user = usersMock.get(`users/${id}`)

  return user ? Response.json(user) : new Response(null, { status: 404 })
}
