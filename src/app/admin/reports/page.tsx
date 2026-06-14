import type { Metadata } from "next"
import Link from "next/link"
import { requireAdmin } from "@/lib/auth-helpers"
import { getOpenReports } from "@/lib/reports"
import { REPORT_REASON_LABELS } from "@/lib/validations/report"
import { Badge } from "@/components/ui/badge"
import { timeAgo } from "@/lib/format"
import { AdminReportRow } from "@/components/admin-report-row"

export const metadata: Metadata = { title: "Reports — Admin" }

export default async function AdminReportsPage() {
  await requireAdmin()
  const reports = await getOpenReports()

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Open reports ({reports.length})</h1>

      {reports.length === 0 ? (
        <p className="text-sm text-muted-foreground">No open reports. Nice and quiet.</p>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{REPORT_REASON_LABELS[report.reason]}</Badge>
                    <span className="text-xs text-muted-foreground">{timeAgo(report.createdAt)}</span>
                  </div>
                  <p className="text-sm">
                    Reported by{" "}
                    {report.reporter.username ? (
                      <Link href={`/u/${report.reporter.username}`} className="font-medium hover:underline">
                        {report.reporter.name ?? report.reporter.username}
                      </Link>
                    ) : (
                      <span className="font-medium">{report.reporter.name ?? "Member"}</span>
                    )}
                  </p>
                  {report.listing ? (
                    <p className="text-sm">
                      Listing:{" "}
                      <Link href={`/listings/${report.listing.id}`} className="font-medium hover:underline">
                        {report.listing.title}
                      </Link>
                    </p>
                  ) : null}
                  {report.reportedUser ? (
                    <p className="text-sm">
                      User:{" "}
                      {report.reportedUser.username ? (
                        <Link href={`/u/${report.reportedUser.username}`} className="font-medium hover:underline">
                          {report.reportedUser.name ?? report.reportedUser.username}
                        </Link>
                      ) : (
                        <span className="font-medium">{report.reportedUser.name ?? "Member"}</span>
                      )}
                    </p>
                  ) : null}
                  {report.details ? (
                    <p className="text-sm text-muted-foreground">{report.details}</p>
                  ) : null}
                </div>
                <AdminReportRow reportId={report.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
