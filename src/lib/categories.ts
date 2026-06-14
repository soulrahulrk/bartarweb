// Static category list — mirrors prisma/seed.ts. Used for navigation and as a
// resilient fallback for UI before/without a database connection.
export const CATEGORIES = [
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
] as const

export type CategoryItem = (typeof CATEGORIES)[number]
