export function getBadgeClass(status) {
  if (status === "completed") return "badge badge-completed";
  if (status === "processing") return "badge badge-processing";
  return "badge badge-pending";
}
