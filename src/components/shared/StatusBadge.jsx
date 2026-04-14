const STATUS_STYLES = {
  Pending:   "bg-orange-100 text-orange-700",
  Matched:   "bg-blue-100 text-blue-700",
  Approved:  "bg-green-100 text-green-700",
  Completed: "bg-teal-100 text-teal-700",
  Cancelled: "bg-gray-100 text-gray-600",
  Rejected:  "bg-red-100 text-red-700",
  Active:    "bg-red-100 text-red-700 animate-pulse",
  Resolved:  "bg-green-100 text-green-700",
  Scheduled: "bg-blue-100 text-blue-700",
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || "bg-gray-100 text-gray-600";
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${style}`}>
      {status}
    </span>
  );
}
