export function isPostDue(status: string, scheduledAt: Date, now: Date): boolean {
  return status === "SCHEDULED" && scheduledAt.getTime() <= now.getTime();
}

export function computeOverallStatus(
  targetStatuses: Array<"PENDING" | "PUBLISHED" | "FAILED">
): "PUBLISHED" | "PARTIAL_FAILURE" | "FAILED" {
  if (targetStatuses.some((s) => s === "PENDING")) {
    throw new Error("computeOverallStatus called before all targets attempted");
  }
  const allPublished = targetStatuses.every((s) => s === "PUBLISHED");
  if (allPublished) return "PUBLISHED";
  const allFailed = targetStatuses.every((s) => s === "FAILED");
  if (allFailed) return "FAILED";
  return "PARTIAL_FAILURE";
}
