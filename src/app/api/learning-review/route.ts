import { jsonSingle, withRouteError } from "@/lib/api-helpers";
import { getLearningReviewPayload } from "@/lib/demo-data";

export function GET() {
  return withRouteError(() => jsonSingle(getLearningReviewPayload()));
}
