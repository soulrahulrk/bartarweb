"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { setReportStatus } from "@/app/actions/admin"
import { Button } from "@/components/ui/button"

type Props = {
  reportId: string
}

export function AdminReportRow({ reportId }: Props) {
  const router = useRouter()
  const [pending, setPending] = useState<"RESOLVED" | "DISMISSED" | null>(null)

  async function handle(status: "RESOLVED" | "DISMISSED") {
    setPending(status)
    const result = await setReportStatus(reportId, status)
    setPending(null)
    if (result.ok) {
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending !== null}
        onClick={() => handle("RESOLVED")}
      >
        {pending === "RESOLVED" ? <Loader2 className="size-4 animate-spin" /> : null}
        Resolve
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={pending !== null}
        onClick={() => handle("DISMISSED")}
      >
        {pending === "DISMISSED" ? <Loader2 className="size-4 animate-spin" /> : null}
        Dismiss
      </Button>
    </div>
  )
}
