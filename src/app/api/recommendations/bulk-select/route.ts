import { idsPayloadSchema, jsonSingle, jsonError, withRouteError } from "@/lib/api-helpers";

export async function POST(request: Request) {
  return withRouteError(async () => {
    const body = await request.json();
    const parsed = idsPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError("INVALID_IDS", "候補を一件以上選択してください。");
    }

    return jsonSingle({
      queuedCount: parsed.data.ids.length,
      message: "承認キューへ追加しました。",
    });
  });
}
