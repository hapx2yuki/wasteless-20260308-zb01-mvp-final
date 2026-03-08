import { jsonSingle, withRouteError } from "@/lib/api-helpers";
import { getRecommendationStats } from "@/lib/demo-data";

export function GET() {
  return withRouteError(() => jsonSingle(getRecommendationStats()));
}
