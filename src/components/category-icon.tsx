import {
  Laptop,
  Smartphone,
  Car,
  Armchair,
  Refrigerator,
  Shirt,
  BookOpen,
  Dumbbell,
  Music,
  Gamepad2,
  Wrench,
  Package,
  type LucideIcon,
} from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  laptop: Laptop,
  smartphone: Smartphone,
  car: Car,
  armchair: Armchair,
  refrigerator: Refrigerator,
  shirt: Shirt,
  "book-open": BookOpen,
  dumbbell: Dumbbell,
  music: Music,
  "gamepad-2": Gamepad2,
  wrench: Wrench,
  package: Package,
}

export function CategoryIcon({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const Icon = ICONS[name] ?? Package
  return <Icon className={className} />
}
