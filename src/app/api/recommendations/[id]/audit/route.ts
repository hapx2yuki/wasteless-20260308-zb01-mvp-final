import { jsonSingle, withRouteError } from "@/lib/api-helpers";
import { getRecommendationDetail } from "@/lib/demo-data";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  return withRouteError(async () => {
    const { id } = await context.params;
    const detail = getRecommendationDetail(id);
    return jsonSingle({
      history: detail.history,
      relatedRecommendations: detail.relatedRecommendations,
    });
  });
}
