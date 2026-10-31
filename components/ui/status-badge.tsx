import { Badge, type BadgeProps } from "@/components/ui/badge";

// Label and colour for every status/priority value shown in the app.
const STATUS_STYLES: Record<string, { label: string; variant: BadgeProps["variant"] }> = {
  VACANT: { label: "Vacant", variant: "warning" },
  OCCUPIED: { label: "Occupied", variant: "success" },
  MAINTENANCE: { label: "Maintenance", variant: "destructive" },
  ACTIVE: { label: "Active", variant: "success" },
  EXPIRED: { label: "Expired", variant: "muted" },
  TERMINATED: { label: "Terminated", variant: "destructive" },
  PENDING: { label: "Pending", variant: "warning" },
  PAID: { label: "Paid", variant: "success" },
  OVERDUE: { label: "Overdue", variant: "destructive" },
  PARTIAL: { label: "Partial", variant: "info" },
  OPEN: { label: "Open", variant: "warning" },
  IN_PROGRESS: { label: "In Progress", variant: "info" },
  RESOLVED: { label: "Resolved", variant: "success" },
  CLOSED: { label: "Closed", variant: "muted" },
  LOW: { label: "Low", variant: "muted" },
  MEDIUM: { label: "Medium", variant: "warning" },
  HIGH: { label: "High", variant: "destructive" },
  URGENT: { label: "Urgent", variant: "destructive" },
  RESIDENTIAL: { label: "Residential", variant: "info" },
  COMMERCIAL: { label: "Commercial", variant: "secondary" },
  MIXED: { label: "Mixed Use", variant: "default" },
  CONFIRMED: { label: "Confirmed", variant: "info" },
  CHECKED_IN: { label: "Checked In", variant: "success" },
  CHECKED_OUT: { label: "Checked Out", variant: "muted" },
  CANCELLED: { label: "Cancelled", variant: "destructive" },
  NO_SHOW: { label: "No Show", variant: "destructive" },
  RECEIVED: { label: "Received", variant: "success" },
};
export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? { label: status, variant: "default" };
  return (
    <Badge variant={style.variant}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {style.label}
    </Badge>
  );
}
