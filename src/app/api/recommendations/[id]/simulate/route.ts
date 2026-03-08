import {
  jsonError,
  jsonSingle,
  simulateSchema,
  withRouteError,
} from "@/lib/api-helpers";
import { simulateRecommendation } from "@/lib/demo-data";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  return withRouteError(async () => {
    const { id } = await context.params;
    const parsed = simulateSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_SIMULATION", "シミュレーション価格を確認してください。");
    }

    return jsonSingle(simulateRecommendation(id, parsed.data.recommendedPriceYen));
  });
}
