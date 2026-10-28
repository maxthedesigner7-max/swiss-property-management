// Reconstructed from the production build (module 121829).
import { Badge } from "@/components/ui/badge";
const l = {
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
export function StatusBadge({ status }) {
  const r = l[status] ?? { label: status, variant: "default" };
  return <Badge variant={r.variant}>{r.label}</Badge>;
}
