import { jsonSingle, withRouteError } from "@/lib/api-helpers";
import { queryApprovals } from "@/lib/route-queries";

export function GET() {
  return withRouteError(() => {
    const data = queryApprovals({
      page: 1,
      perPage: 50,
      q: "",
      sortBy: "scheduledApplyAt",
      order: "asc",
      filters: {},
    });

    return jsonSingle({
      pending: data.data.length,
      highRisk: data.data.filter((item) => item.wasteRiskLevel === "高").length,
    });
  });
}
