import { jsonList, parseListQuery, withRouteError } from "@/lib/api-helpers";
import { queryApprovals } from "@/lib/route-queries";

export function GET(request: Request) {
  return withRouteError(() => {
    const params = parseListQuery(new URL(request.url));
    return jsonList(queryApprovals(params));
  });
}
