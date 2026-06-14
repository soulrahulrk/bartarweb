"use client"

import { useState } from "react"
import { Flag, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createReport } from "@/app/actions/reports"
import { REPORT_REASONS, REPORT_REASON_LABELS } from "@/lib/validations/report"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

type Props =
  | { listingId: string; reportedUserId?: undefined }
  | { reportedUserId: string; listingId?: undefined }

export function ReportDialog(props: Props) {
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [reason, setReason] = useState<(typeof REPORT_REASONS)[number]>("SPAM")
  const [details, setDetails] = useState("")

  async function handleSubmit() {
    setSubmitting(true)
    const result = await createReport({
      listingId: props.listingId ?? null,
      reportedUserId: props.reportedUserId ?? null,
      reason,
      details: details || null,
    })
    setSubmitting(false)
    if (result.ok) {
      toast.success("Thanks — our team will review this.")
      setOpen(false)
      setDetails("")
    } else {
      toast.error(result.error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground">
          <Flag className="size-3.5" /> Report
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report {props.listingId ? "listing" : "user"}</DialogTitle>
          <DialogDescription>
            Let us know what&apos;s wrong. Reports are reviewed by our team.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Reason</Label>
            <Select value={reason} onValueChange={(v) => setReason(v as typeof reason)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPORT_REASONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {REPORT_REASON_LABELS[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="report-details">Details (optional)</Label>
            <Textarea
              id="report-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Add any extra context that will help our team"
            />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
            Submit report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
