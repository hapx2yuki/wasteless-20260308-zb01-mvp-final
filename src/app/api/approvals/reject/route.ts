import { jsonError, jsonSingle, rejectionSchema, withRouteError } from "@/lib/api-helpers";

export async function POST(request: Request) {
  return withRouteError(async () => {
    const parsed = rejectionSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_REJECTION", "差戻し内容を確認してください。");
    }

    return jsonSingle({
      rejectedIds: parsed.data.ids,
      reasonCode: parsed.data.reasonCode,
    });
  });
}
