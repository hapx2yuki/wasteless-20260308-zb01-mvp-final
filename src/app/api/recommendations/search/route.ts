import { jsonList, parseListQuery, withRouteError } from "@/lib/api-helpers";
import { queryRecommendations } from "@/lib/route-queries";

export function GET(request: Request) {
  return withRouteError(() => {
    const params = parseListQuery(new URL(request.url));
    return jsonList(queryRecommendations({ ...params, perPage: 50 }));
  });
}
