interface StatusBadgeProps {
  status: string;
}

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-700 border-green-200",
  INACTIVE: "bg-gray-100 text-gray-600 border-gray-200",
  DONE: "bg-green-50 text-green-700 border-green-200",
  PASSED: "bg-green-50 text-green-700 border-green-200",
  FAILED: "bg-red-50 text-red-700 border-red-200",
  ROLLBACK: "bg-red-50 text-red-700 border-red-200",
  "IN PROGRESS": "bg-amber-50 text-amber-700 border-amber-200",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  SCHEDULED: "bg-blue-50 text-blue-700 border-blue-200",
  CANCELLED: "bg-gray-100 text-gray-600 border-gray-200",
  AMAN: "bg-green-50 text-green-700 border-green-200",
  WARNING: "bg-amber-50 text-amber-700 border-amber-200",
  CRITICAL: "bg-red-50 text-red-700 border-red-200",
};

export default function StatusBadge({
  status,
}: StatusBadgeProps) {
  const style =
    statusStyles[status.toUpperCase()] ||
    "bg-gray-100 text-gray-600 border-gray-200";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium ${style}`}
    >
      {status || "-"}
    </span>
  );
}