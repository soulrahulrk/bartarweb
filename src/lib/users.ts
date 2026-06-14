import { prisma } from "@/lib/prisma"

export async function getUserByUsername(username: string) {
  return prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      bio: true,
      city: true,
      state: true,
      createdAt: true,
      ratingAvg: true,
      ratingCount: true,
    },
  })
}
