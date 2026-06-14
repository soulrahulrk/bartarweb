import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const categories = [
  { name: "Electronics", slug: "electronics", icon: "laptop" },
  { name: "Mobiles", slug: "mobiles", icon: "smartphone" },
  { name: "Vehicles", slug: "vehicles", icon: "car" },
  { name: "Furniture", slug: "furniture", icon: "armchair" },
  { name: "Home & Appliances", slug: "home-appliances", icon: "refrigerator" },
  { name: "Fashion", slug: "fashion", icon: "shirt" },
  { name: "Books & Stationery", slug: "books-stationery", icon: "book-open" },
  { name: "Sports & Fitness", slug: "sports-fitness", icon: "dumbbell" },
  { name: "Musical Instruments", slug: "musical-instruments", icon: "music" },
  { name: "Toys & Games", slug: "toys-games", icon: "gamepad-2" },
  { name: "Tools & Hardware", slug: "tools-hardware", icon: "wrench" },
  { name: "Others", slug: "others", icon: "package" },
]

async function main() {
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, icon: c.icon },
      create: c,
    })
  }
  console.log(`Seeded ${categories.length} categories.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
