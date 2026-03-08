import { jsonError, jsonSingle, settingsSchema, withRouteError } from "@/lib/api-helpers";
import { getSettings } from "@/lib/demo-data";

export function GET() {
  return withRouteError(() => jsonSingle(getSettings()));
}

export async function PATCH(request: Request) {
  return withRouteError(async () => {
    const parsed = settingsSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_SETTINGS", "設定内容を確認してください。");
    }

    return jsonSingle({
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    });
  });
}
