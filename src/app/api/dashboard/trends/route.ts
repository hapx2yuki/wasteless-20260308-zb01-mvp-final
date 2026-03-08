import { NextResponse } from "next/server";

import { withRouteError } from "@/lib/api-helpers";
import { getDiscountMix, getWasteTrend } from "@/lib/demo-data";

export function GET() {
  return withRouteError(() =>
    NextResponse.json({
      wasteTrend: getWasteTrend(),
      discountMix: getDiscountMix(),
    }),
  );
}
