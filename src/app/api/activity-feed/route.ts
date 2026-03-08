import { jsonSingle, withRouteError } from "@/lib/api-helpers";
import { getActivityFeed } from "@/lib/demo-data";

export function GET() {
  return withRouteError(() => jsonSingle(getActivityFeed()));
}
