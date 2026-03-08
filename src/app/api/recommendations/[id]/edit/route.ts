import { jsonSingle, withRouteError } from "@/lib/api-helpers";
import { getRecommendationEditPayload } from "@/lib/demo-data";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  return withRouteError(async () => {
    const { id } = await context.params;
    return jsonSingle(getRecommendationEditPayload(id));
  });
}
