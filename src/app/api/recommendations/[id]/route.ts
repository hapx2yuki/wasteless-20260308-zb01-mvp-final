import {
  jsonError,
  jsonSingle,
  recommendationPatchSchema,
  withRouteError,
} from "@/lib/api-helpers";
import { getRecommendationDetail } from "@/lib/demo-data";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  return withRouteError(async () => {
    const { id } = await context.params;
    return jsonSingle(getRecommendationDetail(id));
  });
}

export async function PATCH(request: Request, context: RouteContext) {
  return withRouteError(async () => {
    const { id } = await context.params;
    const parsed = recommendationPatchSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_RECOMMENDATION_UPDATE", "入力内容を確認してください。");
    }

    return jsonSingle({
      id,
      ...parsed.data,
      status: "saved",
    });
  });
}
