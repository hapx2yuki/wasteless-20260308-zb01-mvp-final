import { withRouteError, jsonSingle } from "@/lib/api-helpers";
import { getDashboardSummary } from "@/lib/demo-data";

export function GET() {
  return withRouteError(() => jsonSingle(getDashboardSummary()));
}
