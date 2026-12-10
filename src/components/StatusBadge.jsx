const STATUS_STYLES = {
  lost: "bg-error-container text-on-error-container",
  found: "bg-success-container text-on-success-container",
  pending: "bg-warning-container text-on-warning-container",
  approved: "bg-success-container text-on-success-container",
  rejected: "bg-error-container text-on-error-container",
  matched: "bg-primary-container text-on-primary-container",
  returned: "bg-success-container text-on-success-container",
};

const STATUS_LABELS = {
  lost: "Lost",
  found: "Found",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  matched: "Matched",
  returned: "Returned",
};

export default function StatusBadge({ status, label }) {
  const key = String(status || "").toLowerCase();
  const styleClass = STATUS_STYLES[key] || "bg-surface-secondary text-on-surface-variant";
  const text = label || STATUS_LABELS[key] || status;

  return (
    <span
      role="status"
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full shrink-0 font-label text-label-sm ${styleClass}`}
    >
      {text}
    </span>
  );
}
