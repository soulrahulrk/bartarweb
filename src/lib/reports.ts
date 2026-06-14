import { prisma } from "@/lib/prisma"

export async function getOpenReports() {
  return prisma.report.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "asc" },
    include: {
      reporter: { select: { id: true, name: true, username: true } },
      listing: { select: { id: true, title: true } },
      reportedUser: { select: { id: true, name: true, username: true } },
    },
  })
}
